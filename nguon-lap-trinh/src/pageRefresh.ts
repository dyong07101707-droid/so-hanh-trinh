/** Reload the same origin/path with a fresh URL; preserve any private/share
 * fragment and other query flags. No localStorage/sessionStorage writes,
 * no database mutations, and no service-worker cache deletion. */
export function refreshedPageUrl(href:string,now=Date.now()):string{
 const url=new URL(href);
 url.searchParams.set('_refresh',String(now));
 return url.href;
}
export function reloadCurrentPage():void{
 window.location.replace(refreshedPageUrl(window.location.href));
}
