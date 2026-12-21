export function sameOrigin(request:Request) {
 const expected=process.env.DASHBOARD_ORIGIN;
 return !!expected && request.headers.get('origin')===expected;
}
