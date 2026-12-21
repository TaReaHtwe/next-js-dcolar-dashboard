"""Prepare only the existing dcolar_refresh Docker test database; never production."""
import os, secrets, subprocess
from pathlib import Path
from urllib.parse import quote
ROOT=Path(__file__).resolve().parents[2]
DASH=ROOT/'dashboard-next'
DOCKER='/Applications/Docker.app/Contents/Resources/bin/docker'
def sql(statement):
 return subprocess.run([DOCKER,'exec','-i','postgres-18','psql','-U','postgres','-d','dcolar_refresh','-v','ON_ERROR_STOP=1','-At'],input=statement,text=True,capture_output=True,check=True).stdout.strip()
assert sql('SELECT current_database();')=='dcolar_refresh'
if not sql("SELECT to_regclass('dashboard_audit');"):
 sql((ROOT/'backend/db/migrations/007_dashboard_audit.sql').read_text())
env={line.split('=',1)[0]:line.split('=',1)[1] for line in (ROOT/'backend/.env.local').read_text().splitlines() if '=' in line and not line.startswith('#')}
password=secrets.token_urlsafe(32)
# Reporting uses a separate role without write privileges or access to credential columns.
exists=sql("SELECT 1 FROM pg_roles WHERE rolname='dcolar_dashboard_read';")
if not exists:sql("CREATE ROLE dcolar_dashboard_read LOGIN;")
sql("ALTER ROLE dcolar_dashboard_read PASSWORD '"+password+"'; GRANT CONNECT ON DATABASE dcolar_refresh TO dcolar_dashboard_read; GRANT USAGE ON SCHEMA public TO dcolar_dashboard_read;")
tables=['business_category','tenant','tenant_address','card','card_template_master','card_status_master','gift','gift_redeem_history','stamp','news_feed','noti_template','notice_history','user_tenant']
sql('GRANT SELECT ON '+','.join(tables)+' TO dcolar_dashboard_read;')
columns=sql("SELECT string_agg(quote_ident(column_name),',') FROM information_schema.columns WHERE table_schema='public' AND table_name='user' AND column_name <> 'password_hash';")
sql('GRANT SELECT ('+columns+') ON "user" TO dcolar_dashboard_read;')
# New disposable local admin; an existing row is never overwritten.
if not sql("SELECT 1 FROM \"user\" WHERE user_id='__dashboard_admin';"):
 hashed=subprocess.check_output(['/usr/sbin/htpasswd','-bnBC','10','fixture','LocalDashboard1!'],text=True).strip().split(':',1)[1]
 sql("INSERT INTO \"user\"(username,password_hash,role,user_id,date_of_birth,is_lock,delete_flag,gender,region,register_date,update_date) VALUES ('Local Dashboard Admin','"+hashed+"','owner','__dashboard_admin','2000-01-01',false,0,'Other','Test',now(),now());")
path=DASH/'.env.local'
previous={line.split('=',1)[0]:line.split('=',1)[1] for line in path.read_text().splitlines() if '=' in line} if path.exists() else {}
values={'DATABASE_URL':f'postgresql://dcolar_dashboard_read:{quote(password)}@postgres-18:5432/dcolar_refresh?schema=public','DCOLAR_API_BASE_URL':'http://dcolar-api:8080','DCOLAR_API_KEY':env['DCOLAR_API_KEY'],'DASHBOARD_SESSION_SECRET':previous.get('DASHBOARD_SESSION_SECRET',secrets.token_urlsafe(48)),'DASHBOARD_ORIGIN':'http://localhost:3000','COOKIE_SECURE':'false'}
fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
with os.fdopen(fd,'w') as out:out.write('\n'.join(k+'='+v for k,v in values.items())+'\n')
print('Local audit schema, read-only database role and dashboard environment prepared.')
