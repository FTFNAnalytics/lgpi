"""Rebuild from the repo root with python-calamine, beautifulsoup4 and lxml.
Usage: python scripts/expand_history.py CACHE_DIRECTORY
"""
from pathlib import Path
from python_calamine import CalamineWorkbook
from bs4 import BeautifulSoup
import io, json, re, sys, time, unicodedata, urllib.request, zipfile

CACHE=Path(sys.argv[1])
CACHE.mkdir(exist_ok=True,parents=True)
OUT=Path('data/history')
YEARS=range(2020,2025)
URL=json.loads((OUT/'sources.json').read_text())
NAMES=dict(AB='alberta',BC='bc',ON='ontario',QC='quebec')
BASE={p:json.loads(Path(f'data/2024/{n}.json').read_text()) for p,n in NAMES.items()}
METRICS=re.findall(r'key: "([^"]+)", label: "[^"]+", section:',Path("lib/lgpi-data.ts").read_text())
assert len(METRICS)==56
CORE="financial_assets_total financial_liabilities_total net_financial_assets capital_assets long_term_debt total_revenue total_expenditure".split()

def fetch(key,url):
    path=CACHE/key
    if not path.exists():
        req=urllib.request.Request(url,headers={'User-Agent':'LGPI-reconstruction/1.0'})
        with urllib.request.urlopen(req,timeout=150) as response:
            data=response.read()
        path.parent.mkdir(exist_ok=True,parents=True)
        path.write_bytes(data)
        if key.startswith("legacy/"): time.sleep(10.1)
    return path

def book(key):
    path=fetch(key,URL[key])
    if key.startswith('ON'):
        with zipfile.ZipFile(path) as z:
            entries=[n for n in z.namelist() if n.lower().endswith('.xlsx')]
            assert len(entries)==1
            return CalamineWorkbook.from_filelike(io.BytesIO(z.read(entries[0])))
    return CalamineWorkbook.from_path(str(path))

def clean(s):
    ascii_name=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub('[^a-z0-9]+','-',ascii_name.replace("'","")).strip('-')

def number(v):
    return None if v in (None,'','No Data Submitted','NA','N/A','-','—') else round(float(v))

def template(p):
    obs=BASE[p]['observations']
    for r in obs:
        if r['municipalitySlug']==obs[0]['municipalitySlug']:
            yield r['metric'],r['sourceFieldCodes'],r['mappingMethod'],r['sourceLocation'].split(':')[0]

def field(m,codes,method,src,loc,review=False):
    return [m,codes,method,src,loc,review]

def compute(fields,values):
    result={}
    for m,codes,method,src,loc,review in fields:
        inputs=[number(values.get(k)) for k in codes]
        v=None
        if None not in inputs:
            v=inputs[0]-sum(inputs[1:]) if method=='derived_residual' else sum(inputs)
        result[m]=v
        if m=='total_revenue': values[m]=v
    return [None if v is None else v/1000 for v in result.values()]

def residual(fields):
    by={f[0]:f[1] for f in fields}
    used=['net_taxes','user_charges','investment_income','developer_contributions','government_grants_total']
    codes=['total_revenue']+[c for k in used for c in by[k]]
    fields.append(field('revenue_other',codes,'derived_residual',fields[0][3],
                        'Total revenue less taxes, charges, investment income, developer contributions and grants'))

def alberta(y):
    src=f'AB{y}'
    w=book(src)
    vals={}; labels={}; meta={}
    for sheet in ['A(1)-Total','D(1)-Total','C(1)-Revenue']:
        rows=w.get_sheet_by_name(sheet).to_python()
        labels.update({k:str(v).strip() for k,v in zip(rows[2][4:],rows[1][4:]) if k})
        for row in rows[3:]:
            if not row[2]:continue
            code=str(row[2]).zfill(4)
            if sheet=='A(1)-Total':meta[code]=(row[3],row[1])
            vals.setdefault(code,{}).update({k:v for k,v in zip(rows[2][4:],row[4:]) if k})
    cols=[]
    for m,codes,method,sheet in template('AB'):
        if m=='revenue_other':continue
        if y<=2022:
            codes={'federal_grants':['01890','01900'],'provincial_grants':['01910','01920'],
                   'government_grants_total':['01890','01900','01910','01920','01930']}.get(m,codes)
            codes=[c for c in codes if c!='01568' and not(y==2020 and c in ('01962','02105'))]
        cols.append(field(m,codes,method,src,sheet+': '+' + '.join(labels[c] for c in codes)))
    residual(cols)
    return cols,{code:(name.title(),0,compute(cols,vals[code])) for code,(name,kind) in meta.items()
                 if kind in ('City','Town') or code in [x['sourceCode'] for x in BASE['AB']['municipalities']]}

def bc_id(name,kind):
    name=re.sub(r' - [A-Z]$','',name.strip())
    return clean(name)+(':'+kind if name in ('Langley','North Vancouver') else '')

def british_columbia(y):
    vals={}; meta={}; cols=[]
    for c in ['201','301','302','304','401','402','502','601.1']:
        src=f'BC{y}-'+c.replace('.','_')
        rows=book(src).get_sheet_by_index(0).to_python()
        assert str(y) in str(rows[0])
        labels=[str(v).strip() for v in rows[1]]
        for row in rows[2:]:
            if not row[1] or not row[0]: continue
            key=bc_id(row[0],row[1])
            if c=='201':
                display=re.sub(r' - [A-Z]$','',row[0].strip())
                if ':' in key: display+=(' (City)' if row[1]=='C' else ' (District)')
                meta[key]=(display,number(row[5]) or 0)
            vals.setdefault(key,{}).update({c+':'+k:v for k,v in zip(labels[3:],row[3:])})
    for m,codes,method,_ in template('BC'):
        if y<=2022:codes=[c for c in codes if 'Obligation Accretion' not in c]
        src=f'BC{y}-'+codes[0].split(':')[0].replace('.','_')
        cols.append(field(m,codes,method,src,' + '.join(codes),m=='employee_future_benefit_liability'))
    return cols,{k:(n,pop,compute(cols,vals[k])) for k,(n,pop) in meta.items() if k in vals}

def ontario(y):
    vals={};meta={};cols=[];labels={}
    wanted={k for _,codes,_,_ in template('ON') for k in codes}
    for c in ['02','10','40','42','70','74']:
        w=book(f'ON{y}-{c}')
        it=w.get_sheet_by_name('SCHEDULE '+c).iter_rows()
        for _ in range(5):h=[str(v).strip() for v in next(it)]
        idx={k:h.index(k) for k in ['Municipality','MAH Code','Line','Tier','Line Description','Year']}
        col='40 xxxx 11' if c=='40' else c+' xxxx 01'
        ci=h.index(col)
        for row in it:
            if not row[idx['Line']] or str(row[idx['Year']])!=str(y):continue
            code=str(row[idx['MAH Code']])
            line=int(row[idx['Line']])
            if c=='02' and line==41 and row[idx['Tier']] in ('LT','ST'):
                n=re.sub(' (Tp|C|M|T|V|TV|Town)$','',row[idx['Municipality']].strip()).replace(' - ','-')
                meta[code]=(n,number(row[ci]) or 0)
            key=f'{c}:{line}:{col}'
            if key in wanted:
                labels.setdefault(key,row[idx['Line Description']])
                val=vals.setdefault(code,{})
                assert key not in val,(y,code,key)
                val[key]=row[ci]
    for m,codes,method,_ in template('ON'):
        src=f'ON{y}-'+codes[0].split(':')[0]
        cols.append(field(m,codes,method,src,' / '.join(labels.get(c) or c for c in codes),
                   m in ('net_taxes','long_term_debt','employee_future_benefit_liability')))
    return cols,{k:(n,pop,compute(cols,vals[k])) for k,(n,pop) in meta.items() if k in vals}

# MAMH coded RF forms S7, S8, S16, S19. Consolidated actuals (not budget).
OLD_QC=dict(financial_assets_total='3039',holdings_council_controlled='3036',
    long_term_debt='3047',employee_future_benefit_liability='3048',
    financial_liabilities_total='3022',net_financial_assets='482a',capital_assets='3040',
    total_revenue='3171',total_expenditure='3181',total_expenditure_object='4426',
    net_taxes='3163 3164',user_charges='3167',developer_contributions='427a',
    government_grants_total='3166',investment_income='598c 3195',
    salaries_benefits='151d 462a 152d 463a',interest_expense='4412 4413 4414 4415',
    grants_object='4417 596c 4482 597c 4423',goods_services_total='971c 974c 976c 978c',
    depreciation_function='465a',depreciation_object='465a',financial_assets_other='3039 3036')
for i,key in enumerate('general_government_total public_safety_total transportation_total environmental_services social_services_total planning_development recreation_culture utility_operations'.split()):
    OLD_QC[key]=str(3172+i)

def quebec(y):
    src=f'QC{y}'
    w=book(src)
    cols=[]; rows={}
    for m,codes,method,_ in template('QC'):
        if m=='revenue_other':continue
        if y<2023:
            codes=['p'+c for c in OLD_QC[m].split() if not (y==2020 and c in ['151d','152d'])]
            if method!='derived_residual':method='direct' if len(codes)==1 else 'derived_sum'
        elif codes[0] in {'CRIIX00632','CRIIX00637','CRIIX00645','CRIIX00646','CRIIX00640','CRIIX00647','CRIIX00649'}:
            # S8 is available even when an entity does not file S15.
            codes=[f'CRIIX{int(c[-5:])-195:05d}' for c in codes]
        loc=('RF municipal' if y<2023 else 'SimpleOccurrence')+' · '+' / '.join(codes)
        cols.append(field(m,codes,method,src,loc,m in ('holdings_council_controlled','goods_services_total')))
    residual(cols)
    it=w.get_sheet_by_index(0).iter_rows()
    h=next(it)
    idx={k:h.index(k) for f in cols for k in f[1] if k!='total_revenue'}
    for row in it:
        code=str(row[0]).zfill(5)
        if not code.isdigit() or not row[1]:continue
        if y>=2023 and str(row[9]).upper() not in ('MUN','MUNICIPALITÉ LOCALE','M'):continue
        assert code not in rows,code
        rows[code]=(row[1],(number(row[10]) or 0) if y>=2023 else 0,
                    compute(cols,{k:row[i] for k,i in idx.items()}))
    return cols,rows



def original(p):
    ids={}
    for item in BASE[p]['municipalities']:
        code=(bc_id(item['sourceMunicipality'],item['sourceType']) if p=='BC'
              else item.get('sourceCode') or item.get('mahCode'))
        ids[code]=item['slug']
    if p=='ON': ids['16103']='hamilton'
    return ids

def valid(cols,row):
    vals={f[0]:v for f,v in zip(cols,row[2])}
    return (all(vals.get(k)!=None for k in CORE)
            and min(vals['total_revenue'],vals['total_expenditure'],vals['capital_assets'])>0
            and abs(vals['financial_assets_total']-vals['financial_liabilities_total']-vals['net_financial_assets'])<.01)

def panel(p,annual):
    existing=original(p)
    common=set.intersection(*[set(rows) for cols,rows in annual.values()])
    good=[key for key in common if key not in existing and all(valid(cols,rows[key]) for cols,rows in annual.values())]
    latest=annual[2024][1]
    cities12=['Airdrie','Beaumont','Brooks','Camrose','Chestermere','Cold Lake','Fort Saskatchewan',
              'Lacombe','Leduc','Lloydminster','Spruce Grove','Wetaskiwin']
    if p=='AB':
        candidates=cities12+['Cochrane','Okotoks','Canmore','Sylvan Lake','High River','Strathmore','Morinville']
        good=sorted([k for k in good if latest[k][0] in candidates],key=lambda k:candidates.index(latest[k][0]))
    else:
        good=sorted(good,key=lambda k:(-latest[k][1],k))
    quota=dict(AB=14,BC=24,ON=35,QC=29)[p]
    additions={k:clean(latest[k][0]) for k in good[:quota]}
    assert len(additions)==quota,(p,len(good))
    added=[[slug,latest[k][0],p,k] for k,slug in additions.items()]
    years={}
    for y,(cols,rows) in annual.items():
        include={**existing,**additions} if y<2023 else dict(additions)
        if p=='ON' and y==2023:include['16103']='hamilton'
        if p=='QC' and y>=2023:include.update({k:v for k,v in existing.items() if v in ('drummondville','brossard')})
        data={}
        for code,slug in include.items():
            if code not in rows:
                raise ValueError((p,y,slug,code))
            name,pop,values=rows[code]
            if not valid(cols,rows[code]):
                raise ValueError(('Incomplete or unbalanced return',p,y,slug))
            data[slug]=[code,name,values]
        years[y]={'fields':cols,'rows':data}
    return {'added':added,'years':years}

def write(name,data):
    (OUT/name).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')


# Published statement totals in CAD. The 2021 comparative is from the 2022 report.
WH_KEYS=CORE+['employee_future_benefit_liability','net_taxes','government_grants_total',
              'user_charges','investment_income','general_government_total','public_safety_total',
              'transportation_total','environmental_services','planning_development','recreation_culture']
WHITEHORSE={
 2020:('https://www.whitehorse.ca/wp-content/uploads/2022/04/2020AnnualReport.pdf#page=29',
       [89877492,33224354,56653138,453941502,7063810,94401809,84247380,3543100,43929493,24907126,17439588,804598,15907566,9975956,22920269,17472166,3206306,14512480]),
 2021:('https://www.whitehorse.ca/wp-content/uploads/2023/09/City-of-Whitehorse_2022-Annual-Report.pdf#page=23',
       [108910431,41596865,67313566,461037026,15732019,105779646,89009606,3686300,44549904,24635706,18827526,687146,20307519,10569753,23782545,16886954,2394256,14882141]),
 2022:('https://www.whitehorse.ca/wp-content/uploads/2023/09/City-of-Whitehorse_2022-Annual-Report.pdf#page=23',
       [115329857,42797487,72532370,456186455,14352196,100257612,98509894,3724600,47145564,24271489,19957377,2511742,22991654,11077343,26843125,18110789,3106355,16192250])
}
PATHS={
  "cape-breton": "/37/cape-breton/financial/",
  "charlottetown": "/39/charlottetown/financial/",
  "fredericton": "/34/fredericton/financial/",
  "halifax": "/37/halifax/financial/",
  "iqaluit": "/2155/iqaluit/financial/",
  "moncton": "/34/moncton/financial/",
  "regina": "/41/regina/financial/",
  "saint-john": "/34/saint-john/financial/",
  "saskatoon": "/41/saskatoon/financial/",
  "st-johns": "/35/st-johns/financial/",
  "winnipeg": "/33/winnipeg/financial/",
  "yellowknife": "/36/yellowknife/financial/"
}
def legacy():
    scores={}
    financial=[]
    for y in range(2020,2023):
        url='https://lgpi.ca/transparency/'+str(y)
        soup=BeautifulSoup(fetch('legacy/'+str(y),url).read_bytes(),'lxml',from_encoding='utf-8')
        assert str(y) in soup.h1.text
        scores[y]={}
        for row in soup.select('table tr'):
            if not row.a or not row.select('td'):continue
            slug=row.a['href'].split('/')[2]
            values=[int(c.get_text(strip=True).split('/')[0]) for c in row.select('td')[1:]]
            assert len(values)==11 and sum(values[:10])==values[-1]
            scores[y][slug]=values[:10]
        assert len(scores[y])==96
        for slug,path in PATHS.items():
            if slug=='fredericton' and y==2020:
                # The LGPI archive shows zero expenses. Use the audited statements throughout.
                url='https://www.fredericton.ca/sites/default/files/2023-05/2020_audited_financial_statements_cof_en.pdf#page=30'
                keys=CORE+['net_taxes','investment_income','public_safety_total','salaries_benefits',
                           'goods_services_total','depreciation_object','interest_expense','object_other','total_expenditure_object']
                amounts=[73456163,59530888,13925275,598898890,37188113,151787310,138267038,
                         108183452,914179,46333366,72872114,37449768,24601879,1287423,2055854,138267038]
                assert len(amounts)==len(keys) and amounts[0]-amounts[1]==amounts[2] and sum(amounts[-6:-1])==amounts[6]
                financial.append([slug,y,url,'Fredericton audited statements · F-3, F-4 and expenses by object',
                                  dict(zip(keys,[x/1000 for x in amounts])),[]])
                continue
            url='https://lgpi.ca'+path+str(y)
            soup=BeautifulSoup(fetch('legacy/'+slug+str(y),url).read_bytes(),'lxml',from_encoding='utf-8')
            assert str(y)+' Financial data' in soup.h1.text and clean(soup.h1.text.split(' for ')[-1])==slug
            rows=[[c.get_text(strip=True) for c in r.select('td')] for r in soup.select('table tr') if r.select('td') and not r.h3]
            assert len(rows)==len(METRICS)
            for idx,expected in {0:'Capital assets',1:'Financial assets total',4:'Long term debt',
                                 6:'Financial liabilities total',7:'Financial Assets - Financial Liabilities',
                                 17:'Total revenue',45:'Total expenditure',55:'Total expenditure by object'}.items():
                assert rows[idx][0]==expected,(slug,y,idx,rows[idx][0])
            vals={}; derived=[]
            for m,(label,amount,*other) in zip(METRICS,rows):
                v=amount.replace(',','').replace('−','-')
                vals[m]=None if v.lower() in ('n/a','','-') else float(v)
            a,b,n=[vals[k] for k in CORE[:3]]
            if a is not None and b is not None and n is None:
                vals['net_financial_assets']=a-b
                derived.append('net_financial_assets')
            assert all(vals[k] is not None for k in CORE),(slug,y)
            assert abs(a-b-vals['net_financial_assets'])<=1,(slug,y)
            assert vals['total_revenue']>0 and vals['total_expenditure']>0,(slug,y)
            financial.append([slug,y,url,'Legacy LGPI · totals in thousands',vals,derived])
        url,amounts=WHITEHORSE[y]
        assert len(amounts)==len(WH_KEYS) and amounts[0]-amounts[1]==amounts[2]
        financial.append(['whitehorse',y,url,'Whitehorse · Statements 1 and 2, '+str(y)+' actuals',
                          dict(zip(WH_KEYS,[x/1000 for x in amounts])),[]])
    financial.append(['regina',2023,'https://openregina.ca/dataset/5e011351-3612-4a51-919d-914dcef52ffb/resource/dae57e17-4742-42fb-a090-1dcc59260bdd/download/cor_2023_annual_report.pdf#page=78',
                      'Regina annual report · tangible capital assets, PDF p. 78',{'capital_assets':2710194},[]])
    write('legacy.json',dict(scores=scores,financial=financial))

if __name__=='__main__':
    for province,reader in zip(NAMES,[alberta,british_columbia,ontario,quebec]):
        write(province+'.json',panel(province,{y:reader(y) for y in YEARS}))
    legacy()

