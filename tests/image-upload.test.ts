import {test} from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {encodeDashboardImage} from '../lib/image-upload';

test('card artwork preserves dimensions and RGBA pixels in lossless WebP',async()=>{
 const pixels=Buffer.from([255,0,0,255,0,255,0,128,0,0,255,255,255,255,0,64]);
 const input=await sharp(pixels,{raw:{width:2,height:2,channels:4}}).png().toBuffer();
 for(const field of ['path','stampPath','cardTemplateFront','cardTemplateBg']){
  const result=await encodeDashboardImage(input,field),meta=await sharp(result).metadata();
  assert.equal(meta.format,'webp');assert.equal(meta.width,2);assert.equal(meta.height,2);assert.equal(meta.hasAlpha,true);
  assert.deepEqual(await sharp(result).raw().toBuffer(),pixels);
 }
});
test('JPEG and existing WebP photos produce readable static WebP',async()=>{
 for(const format of ['jpeg','webp'] as const){
  const input=await sharp({create:{width:120,height:80,channels:3,background:'#bc7255'}}).toFormat(format).toBuffer();
  const meta=await sharp(await encodeDashboardImage(input,'tenantImage')).metadata();
  assert.equal(meta.format,'webp');assert.equal(meta.width,120);assert.equal(meta.height,80);
 }
});
test('invalid, unsupported and oversized-dimension images are rejected',async()=>{
 await assert.rejects(()=>encodeDashboardImage(Buffer.from('not an image'),'path'));
 await assert.rejects(()=>encodeDashboardImage(Buffer.from('<svg width="10" height="10"></svg>'),'path'));
 const wide=await sharp({create:{width:4097,height:1,channels:3,background:'red'}}).png().toBuffer();
 await assert.rejects(()=>encodeDashboardImage(wide,'path'));
});
