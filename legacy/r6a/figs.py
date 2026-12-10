def smurf(fid):
    T=lambda x,y,t,anc="middle",sz=14,fill="var(--ink)",w="normal":f'<text x="{x}" y="{y}" text-anchor="{anc}" font-size="{sz}" font-weight="{w}" fill="{fill}">{t}</text>'
    R=lambda x,y,w,h,fill="var(--soft)",st="var(--bd)",extra="":f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{fill}" stroke="{st}" {extra}/>'
    h=[f'<svg viewBox="0 0 680 290" width="100%" role="img" aria-label="攻撃者が送信元を攻撃対象に偽装したICMPエコー要求をブロードキャストアドレスあてに1通送ると、中継ネットワークの全端末がエコー応答を攻撃対象に返し、1通が4通に増幅して集中する" style="max-width:680px;display:block">',
       f'<defs><marker id="{fid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.6"/></marker></defs>',
       R(20,50,130,44,"var(--soft)","var(--red)"),T(85,77,"攻撃者",w="600"),
       R(10,136,160,80,"none","var(--bd)"),T(22,158,"ICMPエコー要求 1通","start",13),T(22,181,"送信元：攻撃対象（偽装）","start",13,"var(--red)"),T(22,204,"宛先：ブロードキャスト","start",13,"var(--ac)"),
       '<line x1="85" y1="94" x2="85" y2="134" stroke="var(--bd)" stroke-dasharray="3 3"/>',
       f'<line x1="152" y1="72" x2="222" y2="72" stroke="var(--red)" stroke-width="2.2" marker-end="url(#{fid})"/>',T(187,62,"①",sz=13),
       '<rect x="228" y="22" width="210" height="256" rx="12" fill="none" stroke="var(--bd)" stroke-dasharray="5 4"/>',T(333,44,"中継ネットワーク",sz=13,fill="var(--mu)"),T(333,62,"（全端末に届く）",sz=12,fill="var(--mu)")]
    ys=[76,126,176,226]
    for i,y in enumerate(ys,1):
        h+= [R(268,y,130,36),T(333,y+23,f"端末{i}",sz=13)]
    h+= [R(530,128,130,44,"var(--soft)","var(--red)"),T(595,155,"攻撃対象",w="600")]
    for y in ys:
        h.append(f'<line x1="400" y1="{y+18}" x2="526" y2="{150+(y-151)/8:.0f}" stroke="var(--red)" stroke-width="1.6" marker-end="url(#{fid})"/>')
    h+= [T(595,200,"② エコー応答 4通",sz=13,fill="var(--red)"),T(595,220,"1通が4通に増幅",sz=13)]
    h.append('</svg>')
    return "".join(h)
