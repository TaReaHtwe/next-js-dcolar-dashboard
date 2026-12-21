import Link from 'next/link';
export default function ListPager({page,hasNext,params}:{page:number;hasNext:boolean;params:Record<string,string|undefined>}){
 function href(n:number){const p=new URLSearchParams(Object.entries(params).filter((v):v is [string,string]=>v[1]!==undefined));p.set('page',String(n));return '?'+p.toString();}
 return <nav aria-label="Pagination" className="flex gap-4 items-center py-4">{page>1&&<Link className="btn-ghost" href={href(page-1)}>Previous</Link>}<span>Page {page}</span>{hasNext&&<Link className="btn-ghost" href={href(page+1)}>Next</Link>}</nav>;
}
