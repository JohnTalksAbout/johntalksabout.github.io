// Aggregate counts only. The episode total comes from the podcast feed.
const publicAudience = {"yt":"21.8K","mail":"392","ig":"9,000"};
for (const [key,n] of Object.entries(publicAudience)) {
  for (const item of document.querySelectorAll('#num-'+key+', [data-audience="'+key+'"]')) item.textContent=n;
}
