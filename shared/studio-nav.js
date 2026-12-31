export function nav(active, base = '') {
  const items = [
    ['dashboard','Dashboard','index.html'],['episodes','Episodes','modules/episodes/index.html'],
    ['characters','Characters','modules/characters/index.html'],['environments','Environments','modules/environments/index.html'],
    ['audio','Audio Library','modules/audio/index.html'],['assets','Asset Library','modules/assets/index.html'],
    ['export','Export Center','modules/export/index.html'],['settings','Settings','modules/settings/index.html']
  ];
  const icons = ['◈','▤','●','◇','♫','▦','⇩','⚙'];
  return `<aside class="sidebar"><div class="brand"><strong>YT MISTERY</strong><span>STUDIO</span></div><nav class="nav">${items.map((x,i)=>`<a class="${x[0]===active?'active':''}" href="${base}${x[2]}"><b>${icons[i]}</b><span>${x[1]}</span></a>`).join('')}</nav></aside>`;
}
