import pypdf,pathlib,re,pypdfium2 as pdf
f=next((pathlib.Path.home()/'Downloads').glob('기능교육*제동기*V2.pdf'))
d=pypdf.PdfReader(f);w=pdf.PdfDocument(str(f))
w[5].render(scale=.85).to_pil().save('asset-tools/page.png')
for i,p in enumerate(d.pages):
 t=p.extract_text().replace('\n','')
 if i>=3:print(i+1,re.sub(' +',' ',re.sub(r'“(차장님|관제실).*?”','',t).split('참고사항')[0]))
