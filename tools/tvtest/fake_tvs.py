"""Simulated TVs on 127.0.0.1 for testing app/java TvLink. Uses the message definitions from androidtvremote2."""
import asyncio,ssl,json,hashlib,datetime,sys,base64,hmac
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from androidtvremote2 import polo_pb2 as P, remotemessage_pb2 as R
import websockets
LOG=open('build/tv.log','w',buffering=1)
def log(*a):print(*a,file=LOG)
def mkcert(n):
    k=rsa.generate_private_key(65537,2048);s=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,n)]);now=datetime.datetime(2025,1,1)
    c=x509.CertificateBuilder().subject_name(s).issuer_name(s).public_key(k.public_key()).serial_number(5).not_valid_before(now).not_valid_after(now.replace(year=2040)).sign(k,hashes.SHA256())
    open(f'build/{n}.pem','wb').write(k.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption())+c.public_bytes(serialization.Encoding.PEM));return c
SC=mkcert('tv');mkcert('evil')
def ctx(n='tv',client=False):
    c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain(f'build/{n}.pem')
    if client:c.verify_mode=ssl.CERT_OPTIONAL
    return c
import OpenSSL  # client certificates without a CA need pyOpenSSL
async def rd(r):
    n=s=0
    while True:
        b=(await r.readexactly(1))[0];n|=(b&127)<<s;s+=7
        if b<128:break
    return await r.readexactly(n)
def wr(w,m):
    b=m.SerializeToString();n=len(b);o=b''
    while True:
        o+=bytes([n&127|(128 if n>127 else 0)]);n>>=7
        if not n:break
    w(o+b)
import socket,threading
paired=set()
def srv(port,fn,cert='tv'):
    c=OpenSSL.SSL.Context(OpenSSL.SSL.TLS_SERVER_METHOD);c.use_certificate_file(f'build/{cert}.pem');c.use_privatekey_file(f'build/{cert}.pem')
    c.set_verify(OpenSSL.SSL.VERIFY_PEER|OpenSSL.SSL.VERIFY_FAIL_IF_NO_PEER_CERT,lambda *a:True)
    l=socket.socket();l.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);l.bind(('127.0.0.1',port));l.listen()
    def one(s):
        k=OpenSSL.SSL.Connection(c,s);k.set_accept_state()
        try:
            k.do_handshake();fn(k)
        except Exception as e:log('end',port,type(e).__name__)
        try:k.close()
        except Exception:pass
    def go():
        while True:
            s,_=l.accept();threading.Thread(target=one,args=(s,),daemon=True).start()
    threading.Thread(target=go,daemon=True).start()
def rds(k):
    def ex(n):
        b=b''
        while len(b)<n:b+=k.recv(n-len(b))
        return b
    n=s=0
    while True:
        b=ex(1)[0];n|=(b&127)<<s;s+=7
        if b<128:break
    return ex(n)
def ib(i):return i.to_bytes((i.bit_length()+7)//8,'big')
def polo(k):
    def get():m=P.OuterMessage();m.ParseFromString(rds(k));assert m.protocol_version==2 and m.status==200;return m
    def out():m=P.OuterMessage();m.protocol_version=2;m.status=200;return m
    m=get();assert m.pairing_request.service_name=='atvremote' and m.pairing_request.client_name=='Jihaz';o=out();o.pairing_request_ack.server_name='tv';wr(k.sendall,o)
    m=get();assert m.options.preferred_role==1 and m.options.input_encodings[0].type==3 and m.options.input_encodings[0].symbol_length==6;o=out();o.options.preferred_role=2;e=o.options.input_encodings.add();e.type=3;e.symbol_length=6;wr(k.sendall,o)
    m=get();assert m.configuration.client_role==1 and m.configuration.encoding.type==3;o=out();o.configuration_ack.SetInParent();wr(k.sendall,o)
    pc=k.get_peer_certificate().to_cryptography();log('client cert',pc.subject.rfc4514_string(),pc.version);pc.public_key().verify(pc.signature,pc.tbs_certificate_bytes,__import__('cryptography.hazmat.primitives.asymmetric.padding',fromlist=['x']).PKCS1v15(),hashes.SHA256())
    a=pc.public_key().public_numbers();b=SC.public_key().public_numbers();tail=b'\xab\x0c'
    h=hashlib.sha256(ib(a.n)+ib(a.e)+ib(b.n)+ib(b.e)+tail).digest();open('build/code','w').write((h[:1]+tail).hex().upper())
    m=get();assert m.secret.secret==h;paired.add(ib(a.n));log('atv paired');o=out();o.secret_ack.secret=h;wr(k.sendall,o)
def remote(k):
    if ib(k.get_peer_certificate().to_cryptography().public_key().public_numbers().n) not in paired:log('atv unpaired client');return
    def send(f):m=R.RemoteMessage();f(m);wr(k.sendall,m)
    def cfg(m):m.remote_configure.code1=622;m.remote_configure.device_info.model='Stick';m.remote_configure.device_info.vendor='Xiaomi'
    send(cfg);st=0
    while True:
        m=R.RemoteMessage();m.ParseFromString(rds(k))
        if m.HasField('remote_configure'):
            assert m.remote_configure.code1==622&611 and m.remote_configure.device_info.package_name=='atvremote';send(lambda x:setattr(x.remote_set_active,'active',622))
        elif m.HasField('remote_set_active'):
            send(lambda x:setattr(x.remote_ping_request,'val1',77))
        elif m.HasField('remote_ping_response'):
            assert m.remote_ping_response.val1==77;log('atv ping ok');send(lambda x:setattr(x.remote_start,'started',True))
        elif m.HasField('remote_key_inject'):
            log('atv key',R.RemoteKeyCode.Name(m.remote_key_inject.key_code),R.RemoteDirection.Name(m.remote_key_inject.direction))
            if m.remote_key_inject.key_code==86:return   # STOP drops the connection, to test reconnecting
        elif m.HasField('remote_app_link_launch_request'):log('atv app',m.remote_app_link_launch_request.app_link)
async def sam(ws):
    from urllib.parse import urlparse,parse_qs
    q=parse_qs(urlparse(ws.request.path).query);log('samsung name',base64.b64decode(q['name'][0]).decode(),'token',q.get('token'))
    if 'token' not in q:await asyncio.sleep(.5)
    d={'id':'1'}
    if 'token' not in q:d['token']='12345678'
    await ws.send(json.dumps({'event':'ms.channel.ready'}));await ws.ping();await ws.send(json.dumps({'event':'ms.channel.connect','data':d,'pad':'x'*70000}))
    async for m in ws:p=json.loads(m)['params'];log('samsung key',p['DataOfCmd'],p['Cmd'],p['TypeOfRemote'])
async def lg(ws):
    if ws.request.path!='/':
        assert ws.request.path=='/resources/abc/netinput.pointer.sock'
        async for m in ws:log('lg pad',repr(m))
        return
    async for m in ws:
        m=json.loads(m);r={'id':m['id'],'type':'response','payload':{'returnValue':True}}
        if m['type']=='register':
            if 'signed' in m['payload']['manifest'] and REJECT:await ws.send(json.dumps({'type':'error','id':m['id'],'error':'403 bad signature'}));continue
            if m['payload'].get('client-key')!='KEY1':
                await ws.send(json.dumps({'type':'response','id':m['id'],'payload':{'pairingType':'PROMPT','returnValue':True}}));await asyncio.sleep(.5)
            log('lg registered');await ws.send(json.dumps({'type':'registered','id':m['id'],'payload':{'client-key':'KEY1'}}));continue
        u=m['uri'];log('lg',u,m.get('payload'))
        if 'getPointer' in u:r['payload']['socketPath']='wss://127.0.0.1:3001/resources/abc/netinput.pointer.sock'
        if 'getinfo' in u:r['payload']['wifiInfo']={'macAddress':'aa:bb:cc:dd:ee:ff'}
        await ws.send(json.dumps(r))
REJECT=True
async def http(r,w):
    h=(await r.readuntil(b'\r\n\r\n')).decode();l=h.split('\r\n')[0];log('http',l);p=l.split()[1]
    b={'/query/device-info':'<device-info><user-device-name>Den TV</user-device-name></device-info>','/api/v2/':json.dumps({'device':{'name':'Samsung Q80','wifiMac':'11:22:33:44:55:66'}})}.get(p,'')
    w.write(f'HTTP/1.1 200 OK\r\nContent-Length: {len(b)}\r\n\r\n{b}'.encode());await w.drain()   # keeps the connection open
    await asyncio.sleep(3);w.close()
async def main():
    srv(16467,polo);srv(16466,remote);srv(26466,remote,'evil')
    u=await asyncio.get_running_loop().create_datagram_endpoint(type('W',(asyncio.DatagramProtocol,),{'datagram_received':lambda s,d,a:log('wol',len(d),d[:12].hex())}),local_addr=('127.0.0.1',10009))
    async with websockets.serve(sam,'127.0.0.1',18002,ssl=ctx()),websockets.serve(lg,'127.0.0.1',13001,ssl=ctx()):
        await asyncio.start_server(http,'127.0.0.1',18001);await asyncio.start_server(http,'127.0.0.1',18060);print('ready',flush=True);await asyncio.Future()
asyncio.run(main())
