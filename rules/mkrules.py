"""Builds firestore.rules and storage.rules from the *.base.rules files.
The base files hold the rules for one school's space (Alpha's, at the root).
The same rules are copied under /schools/{sid}/ for every other school, with every
path pointed at that school's space, so a school can only ever reach its own data."""
import re,os
# Alpha now lives in schools/alpha like every other school: the root holds only the global collections
MOVED=True
H=os.path.dirname(os.path.abspath(__file__))
def block(s,start):
    """index range of the {...} block that opens at the first ' {' (end of the match line) after start"""
    i=s.index(' {\n',start)+1;d=0
    for j in range(i,len(s)):
        if s[j]=='{':d+=1
        elif s[j]=='}':
            d-=1
            if d==0:return i,j
    raise ValueError
def cut(body,head):
    i=body.index(head);a,b=block(body,i)
    ls=body.rfind('\n',0,i)+1
    return body[:ls]+body[b+1:].lstrip('\n'),body[ls:b+1]

# ---------- Firestore ----------
src=open(H+'/firestore.base.rules').read()
k=src.index('match /databases/{database}/documents');a,b=block(src,k)
body=src[a+1:b]
tbody,outbox=cut(body,'match /outbox/{id}')
P='/databases/$(database)/documents/'
tbody=tbody.replace(P,P+'schools/$(sid)/')
# give the copied helper functions their own names (…S) so they never clash with the root ones
for fn in sorted(set(re.findall(r'function (\w+)\(',tbody)),key=len,reverse=True):
    tbody=re.sub(r'\b'+fn+r'\(',fn+'S(',tbody)
mo='&& !exists('+P+'schools/$(sid)/meta/owner)'
assert tbody.count(mo)==1
tbody=tbody.replace(mo,mo+'\n        && getAfter('+P+'schools/$(sid)).data.owner == request.auth.uid')
tbody='\n'.join(('  '+l if l.strip() else l) for l in tbody.split('\n'))
newout='''    // Email queue (sent by the Trigger Email extension). Each item is tagged with the sending school.
    function tStaff(s) {
      let p = /databases/$(database)/documents/schools/$(s)/staff/$(request.auth.uid);
      return signedIn() && exists(p) && get(p).data.status == "active";
    }
    match /outbox/{id} {
      allow create: if request.resource.data.to is string
        && request.resource.data.message.html.size() < 400000
        && ((isStaff() && request.resource.data.keys().hasOnly(["to", "replyTo", "message", "by", "at"]))
          || (request.resource.data.keys().hasOnly(["to", "replyTo", "message", "by", "at", "sid"])
            && request.resource.data.sid is string && tStaff(request.resource.data.sid)));
      allow read, delete: if isStaff() && (isBoss() || !permOn("outboxBoss"))
        && resource.data.get("sid", "") == "";
      allow update: if false;
    }
'''
glob='''
    // ===== Which school someone belongs to (staff and families of schools other than Alpha) =====
    match /users/{uid} {
      allow get: if signedIn() && request.auth.uid == uid;
      allow create: if signedIn() && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(["sid", "at"])
        && request.resource.data.sid is string
        && ((existsAfter(/databases/$(database)/documents/schools/$(request.resource.data.sid)/staff/$(uid))
              && getAfter(/databases/$(database)/documents/schools/$(request.resource.data.sid)/staff/$(uid)).data.status == "active")
          || existsAfter(/databases/$(database)/documents/schools/$(request.resource.data.sid)/plink/$(uid)));
      allow update, delete: if false;
    }

    // ===== Kickly is invite-only: a one-time invite link (long random code) lets one new school sign up =====
    match /kickly/invites/list/{code} {
      allow get: if signedIn();
      allow update: if signedIn() && resource.data.used == false
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(["used", "usedBy", "sid", "usedAt"])
        && request.resource.data.used == true && request.resource.data.usedBy == request.auth.uid
        && request.resource.data.sid is string
        && existsAfter(/databases/$(database)/documents/schools/$(request.resource.data.sid));
      allow create, delete: if false;
    }

    // ===== Every other school: same rules as above, inside its own space =====
    match /schools/{sid} {
      allow get: if signedIn() && resource.data.owner == request.auth.uid;
      allow create: if signedIn() && sid.matches('^[a-z0-9][a-z0-9-]{2,39}$')
        && request.resource.data.keys().hasOnly(["owner", "at", "inv"])
        && request.resource.data.owner == request.auth.uid
        && request.resource.data.inv is string
        && get(/databases/$(database)/documents/kickly/invites/list/$(request.resource.data.inv)).data.used == false
        && getAfter(/databases/$(database)/documents/kickly/invites/list/$(request.resource.data.inv)).data.usedBy == request.auth.uid
        && getAfter(/databases/$(database)/documents/kickly/invites/list/$(request.resource.data.inv)).data.sid == sid
        && getAfter(/databases/$(database)/documents/schools/$(sid)/meta/owner).data.uid == request.auth.uid;
      allow update, delete: if false;
'''+tbody.rstrip()+'\n    }\n'
k2=body.rindex('match /{col}/{id}');a2,b2=block(body,k2)
if MOVED:
    newout=newout.replace('''        && ((isStaff() && request.resource.data.keys().hasOnly(["to", "replyTo", "message", "by", "at"]))
          || (request.resource.data.keys().hasOnly(["to", "replyTo", "message", "by", "at", "sid"])
            && request.resource.data.sid is string && tStaff(request.resource.data.sid)));
      allow read, delete: if isStaff() && (isBoss() || !permOn("outboxBoss"))
        && resource.data.get("sid", "") == "";''','''        && request.resource.data.keys().hasOnly(["to", "replyTo", "message", "by", "at", "sid", "from"])
        && request.resource.data.sid is string && tStaff(request.resource.data.sid)
        && (!("from" in request.resource.data) || request.resource.data.from.matches('^[^<>"]{1,80} <no-reply@kickly[.]pro>$'));
      allow read, delete: if false;''')
    assert 'allow read, delete: if false;' in newout
    rootbody='\n    function signedIn() { return request.auth != null; }\n\n'+newout+glob
else:
    rootbody=body.replace(outbox,newout)
    k2=rootbody.rindex('match /{col}/{id}');a2,b2=block(rootbody,k2)
    rootbody=rootbody[:b2+1]+'\n'+glob+rootbody[b2+1:]
out=src[:a+1]+rootbody+src[b:]
out=out.replace('\n','\n',1)
open(H+'/../firestore.rules','w').write('// GENERATED by rules/mkrules.py from rules/firestore.base.rules — edit the base file, then run the script.\n'+out)

# ---------- Storage ----------
s=open(H+'/storage.base.rules').read()
k=s.index('match /b/{bucket}/o');a,b=block(s,k);body=s[a+1:b]
F='/databases/(default)/documents/'
t=body.replace(F,F+'schools/$(sid)/')
for fn in sorted(set(re.findall(r'function (\w+)\(',t)),key=len,reverse=True):
    t=re.sub(r'\b'+fn+r'\(',fn+'S(',t)
t='\n'.join(('  '+l if l.strip() else l) for l in t.split('\n'))
rbody=body.replace(F,F+'schools/alpha/') if MOVED else body
out=s[:a+1]+(('\n    // Files uploaded before Alpha moved into schools/alpha (checked against Alpha’s staff list there)'+rbody) if MOVED else rbody).rstrip()+'\n\n    // ===== Every other school: same rules, inside schools/{sid}/ =====\n    match /schools/{sid} {'+t.rstrip()+'\n    }\n'+s[b:]
open(H+'/../storage.rules','w').write('// GENERATED by rules/mkrules.py from rules/storage.base.rules — edit the base file, then run the script.\n'+out)
print("ok")
