import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanCoverType,normalizeState,coverTypeOf,templates,defaultState,cleanPhotoFit,photoFitOf,defaultPhotoFit,moveGalleryItem,cleanInfoStyle,infoSizeOf,parseAccountBody,formatAccountBody,accountRole} from '../public/model.js';

test('legacy cards without coverType stay compatible',()=>{
 const s=normalizeState({groom:'신랑',bride:'신부',date:'2027-04-17'});
 assert.deepEqual(s.coverType,{});
 assert.deepEqual(coverTypeOf(s,11),{});
});

test('coverType is stored per template and sanitized',()=>{
 const cleaned=cleanCoverType({
  0:{x:8,y:-12,size:120,font:'개구체'},
  11:{x:0,y:0,size:100,font:''},
  12:{x:99,y:-80,size:20,font:'없는글꼴'},
  99:{x:4},
  cover:{x:3},
  3:'bad'
 });
 assert.deepEqual(cleaned,{
  0:{x:8,y:-12,size:120,font:'개구체'},
  12:{x:36,y:-48,size:60}
 });
});

test('normalizeState keeps independent template settings',()=>{
 const s=normalizeState({
  groom:'신랑',bride:'신부',date:'2027-04-17',template:11,
  coverType:{0:{x:6,font:'세리프'},11:{y:-10,size:90}}
 });
 assert.equal(s.template,11);
 assert.deepEqual(coverTypeOf(s,0),{x:6,font:'세리프'});
 assert.deepEqual(coverTypeOf(s,11),{y:-10,size:90});
 assert.deepEqual(coverTypeOf(s,1),{});
 assert.equal(templates.length,17);
 assert.deepEqual(defaultState().coverType,{});
});

test('legacy cards get portrait-friendly photo defaults',()=>{
 const s=normalizeState({groom:'신랑',bride:'신부',date:'2027-04-17'});
 assert.deepEqual(s.photoFit,{});
 assert.deepEqual(photoFitOf(s,'gPortrait'),{z:100,x:50,y:18});
 assert.deepEqual(defaultPhotoFit('coverPhoto',12),{z:100,x:50,y:62});
});

test('photoFit is sanitized and kept per photo',()=>{
 assert.deepEqual(cleanPhotoFit({
  gPortrait:{z:140,x:40,y:8},
  bPortrait:{z:20,x:180,y:-4},
  gallery:{z:120},
  coverPhoto:{z:100,x:50,y:32}
 }),{
  gPortrait:{z:140,x:40,y:8},
  bPortrait:{x:100,y:0},
  coverPhoto:{y:32}
 });
 const s=normalizeState({groom:'신랑',bride:'신부',date:'2027-04-17',photoFit:{gPortrait:{z:130,y:10}}});
 assert.deepEqual(photoFitOf(s,'gPortrait'),{z:130,x:50,y:10});
 assert.deepEqual(photoFitOf(s,'bPortrait'),{z:100,x:50,y:18});
});

test('gallery photos can be reordered without dropping items',()=>{
 assert.deepEqual(moveGalleryItem(['a','b','c','d'],0,2),['b','c','a','d']);
 assert.deepEqual(moveGalleryItem(['a','b','c','d'],3,0),['d','a','b','c']);
 assert.deepEqual(moveGalleryItem(['a','b','c'],1,1),['a','b','c']);
});

test('legacy cards without infoStyle stay compatible',()=>{
 const s=normalizeState({groom:'신랑',bride:'신부',date:'2027-04-17'});
 assert.deepEqual(s.infoStyle,{});
});

test('infoStyle keeps only valid custom values',()=>{
 assert.deepEqual(cleanInfoStyle({color:'#AaBbCc',font:'마루부리',size:120,tracking:6,leading:200,extra:1}),{
  color:'#aabbcc',font:'마루부리',size:120,tracking:6,leading:200
 });
 assert.deepEqual(cleanInfoStyle({color:'red',font:'없는글꼴',size:100,tracking:0,leading:180}),{});
 assert.deepEqual(moveGalleryItem([{title:'식사'},{title:'주차'},{title:'버스'}],2,0).map(x=>x.title),['버스','식사','주차']);
});

test('infoStyle stores separate label, title, and body sizes',()=>{
 assert.deepEqual(cleanInfoStyle({size:95,labelSize:120,titleSize:80,bodySize:140,extra:1}),{
  size:95,labelSize:120,titleSize:80,bodySize:140
 });
 assert.deepEqual(cleanInfoStyle({labelSize:100,titleSize:40,bodySize:200}),{titleSize:70,bodySize:160});
 assert.equal(infoSizeOf({},'labelSize'),100);
 assert.equal(infoSizeOf({size:95},'titleSize'),95);
 assert.equal(infoSizeOf({size:95,bodySize:130},'bodySize'),130);
 assert.equal(infoSizeOf({size:95,bodySize:130},'labelSize'),95);
 const s=normalizeState({groom:'신랑',bride:'신부',date:'2027-04-17',infoStyle:{size:95,labelSize:110}});
 assert.deepEqual(s.infoStyle,{size:95,labelSize:110});
});

test('legacy multiline account text splits into copyable rows',()=>{
 const rows=parseAccountBody('오홍준 국민은행 33333\n김양희 국민은행 3333\n카카오뱅크 1234-21-2423213');
 assert.equal(rows.length,3);
 assert.deepEqual(rows[0],{raw:'오홍준 국민은행 33333',holder:'오홍준',bank:'국민은행',number:'33333',copy:'국민은행 33333'});
 assert.equal(rows[2].bank,'카카오뱅크');
 assert.equal(rows[2].number,'1234-21-2423213');
 assert.equal(accountRole('신랑 오윤택'),'신랑');
 assert.equal(formatAccountBody(rows).split('\n').length,3);
});
