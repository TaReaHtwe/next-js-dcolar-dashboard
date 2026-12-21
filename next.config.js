/** @type {import('next').NextConfig} */
module.exports = {
 output: 'standalone',
 experimental: {serverActions: {bodySizeLimit:'8mb'}},
 async headers(){return [{source:'/:path*',headers:[
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'X-Frame-Options',value:'DENY'},
  {key:'Referrer-Policy',value:'same-origin'}
 ]}];}
};
