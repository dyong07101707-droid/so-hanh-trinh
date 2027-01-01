import test from 'node:test';
import assert from 'node:assert/strict';
import {refreshedPageUrl} from '../src/pageRefresh.ts';
test('refresh retains origin, pathname, existing query and exact share fragment',()=>{
 const input='https://example.github.io/so-hanh-trinh/?release=abc#view='+'b'.repeat(64);
 const u=new URL(refreshedPageUrl(input,123));
 assert.equal(u.origin,'https://example.github.io');assert.equal(u.pathname,'/so-hanh-trinh/');assert.equal(u.searchParams.get('release'),'abc');assert.equal(u.searchParams.get('_refresh'),'123');assert.equal(u.hash,'#view='+'b'.repeat(64));
});
test('refresh leaves key fragment and private-open query intact and replaces only its own cache buster',()=>{
 const url='https://example.github.io/so-hanh-trinh/?mo-so=1&_refresh=1#key='+'a'.repeat(64);
 const u=new URL(refreshedPageUrl(url,456));
 assert.equal(u.searchParams.getAll('_refresh').length,1);assert.equal(u.searchParams.get('_refresh'),'456');assert.equal(u.searchParams.get('mo-so'),'1');assert.equal(u.hash,'#key='+'a'.repeat(64));
});
