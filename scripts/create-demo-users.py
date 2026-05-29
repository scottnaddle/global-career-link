#!/usr/bin/env python3
"""Supabase 데모 계정 생성 스크립트"""
import urllib.request
import json
import sys
import os

# .env.local에서 서비스 키 읽기
env_path = os.path.expanduser('~/dev/career-sw-or-kr/.env.local')
service_key = None
with open(env_path) as f:
    for line in f:
        line = line.strip()
        if line.startswith('SUPABASE_SERVICE_ROLE_KEY='):
            service_key = line.split('=', 1)[1]
            break

if not service_key:
    print("❌ SERVICE_ROLE_KEY not found in .env.local")
    sys.exit(1)

users = [
    {"email": "minjun@gcl.kr", "password": "demo1234", "name": "김민준"},
    {"email": "hr@company.kr", "password": "demo1234", "name": "최팀장"},
    {"email": "admin@gcl.kr", "password": "admin1234", "name": "김관리"},
]

for u in users:
    data = json.dumps({
        "email": u["email"],
        "password": u["password"],
        "email_confirm": True,
        "user_metadata": {"name": u["name"]},
    }).encode()

    req = urllib.request.Request(
        "https://ckrehdygaabmgzrmmdpe.supabase.co/auth/v1/admin/users",
        data=data,
        headers={
            "apikey": service_key,
            "Authorization": f"Bearer {service_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        resp = urllib.request.urlopen(req)
        body = json.loads(resp.read())
        print(f"✅ {u['email']} ({u['name']}) 생성 완료 — ID: {body['id']}")
    except urllib.error.HTTPError as e:
        err_body = json.loads(e.read())
        err_str = json.dumps(err_body).lower()
        if "already" in err_str:
            print(f"⏩ {u['email']} 이미 존재")
        else:
            print(f"❌ {u['email']}: {err_body}")
