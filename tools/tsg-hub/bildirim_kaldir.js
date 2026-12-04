/* @@BILDIRIMSIZ — "Bildirimler" penceresi tamamen kaldırıldı (kullanıcı isteği).
   Zil tuşları ve menü girişi gizlenir, pencere hiçbir yerden açılmaz. Hiçbir kayıt silinmez; okundu bilgileri olduğu gibi durur. */
openNotifs=function(){};
/* "Portföy özeti" (menüde 📈 Özet panosu) penceresi de kaldırıldı; yalnız pencere açılmaz, veri aynen durur. */
openStats=function(){};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#btnBell,#mNotif,[data-ana-act="bell"],[data-scr="notif"],#mStats');if(!b)return;e.preventDefault();e.stopImmediatePropagation()},true);
(function(){const st=document.createElement('style');st.id='bildirimsizCss';st.textContent=`#btnBell,#mNotif,[data-ana-act="bell"],.bn[data-scr="notif"],#mStats{display:none!important}`;document.head.appendChild(st)})();
/* @@BILDIRIMSIZ bitir */
