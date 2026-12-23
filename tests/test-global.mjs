import assert from 'node:assert/strict';
import {dashboardCommand as command,validDashboardAction as valid} from '../Rose/desktop/public/dashboard-commands.js';
import {globalData} from '../Rose/desktop/global-data.mjs';
for(const s of ['Rose, show me the global situation.','Rose, open the world dashboard.',"Rose, what's happening around the world?",'Rose, visualize the situation.'])assert.equal(command(s).type,'open');
assert.equal(command('Rose, close the dashboard.').type,'close');
assert.deepEqual(command('Rose, focus on India.',true),{type:'focus',region:'India'});
assert.equal(command('Rose, show me earthquake updates.',true).layer,'earthquakes');
assert.equal(valid({type:'exec',command:'calc'}),false);
const first=await globalData();const second=await globalData();assert.equal(first.news.fetchedAt,second.news.fetchedAt);
for(const [key,v]of Object.entries(first)){assert(['live','delayed','unavailable'].includes(v.status));assert(Array.isArray(v.items));console.log(key,v.status,v.items.length);}
console.log('PASS: voice/text command routing, rejected unsafe action, real feed schemas and cache reuse.');

