const URL="https://graphql.anilist.co";
const F=`id title{romaji english native} description(asHtml:false) coverImage{large extraLarge} bannerImage episodes averageScore seasonYear status format genres trailer{id site} studios(isMain:true){nodes{name}}`;
const Q={
trending:`query($page:Int,$perPage:Int){Page(page:$page,perPage:$perPage){pageInfo{hasNextPage} media(type:ANIME,sort:TRENDING_DESC){${F}}}}`,
popular:`query($page:Int,$perPage:Int){Page(page:$page,perPage:$perPage){pageInfo{hasNextPage} media(type:ANIME,sort:POPULARITY_DESC){${F}}}}`,
search:`query($search:String,$page:Int,$perPage:Int){Page(page:$page,perPage:$perPage){pageInfo{hasNextPage} media(search:$search,type:ANIME,sort:SEARCH_MATCH){${F}}}}`,
genre:`query($genre:String,$page:Int,$perPage:Int){Page(page:$page,perPage:$perPage){pageInfo{hasNextPage} media(type:ANIME,genre:$genre,sort:POPULARITY_DESC){${F}}}}`
};
function normalize(a){return{id:String(a.id),title:a.title?.english||a.title?.romaji||"Untitled",nativeTitle:a.title?.native||"",description:(a.description||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(),poster:a.coverImage?.extraLarge||a.coverImage?.large||"",banner:a.bannerImage||"",trailer:a.trailer?.site==="youtube"?a.trailer.id:"",episodes:a.episodes,score:a.averageScore?(a.averageScore/10).toFixed(1):"—",year:a.seasonYear||"—",status:a.status||"Unknown",format:a.format||"Anime",genres:a.genres||[],studio:a.studios?.nodes?.[0]?.name||"Unknown"}}
async function run(kind,vars={}){const r=await fetch(URL,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query:Q[kind],variables:{page:1,perPage:24,...vars}})});if(!r.ok)throw Error("Anime catalogue request failed ("+r.status+")");const j=await r.json();if(j.errors?.length)throw Error(j.errors[0].message);return{items:(j.data.Page.media||[]).map(normalize),hasNextPage:!!j.data.Page.pageInfo?.hasNextPage}}
export const getTrending=()=>run("trending");
export const getPopular=(count=24)=>run("popular",{perPage:count});
export const searchAnime=term=>run("search",{search:term});
export const getByGenre=genre=>run("genre",{genre});
export function getViewingOptions(anime){const t=encodeURIComponent(anime?.title||"");return[{name:"Crunchyroll",note:"Check licensed availability",url:`https://www.crunchyroll.com/search?q=${t}`},{name:"YouTube",note:"Search official episodes or trailers",url:`https://www.youtube.com/results?search_query=${t}+official`},{name:"Netflix",note:"Check regional catalogue",url:"https://www.netflix.com/"},{name:"Prime Video",note:"Check regional catalogue",url:"https://www.primevideo.com/"}]}