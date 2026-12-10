import express from 'express';
import {z} from 'zod';
import {pool} from '../bouquet-store-and-auth';
const id=z.string().uuid();
const text=(length:number)=>z.string().trim().min(1).max(length);
const count=z.number().int().min(0).max(1000000);

const api = express.Router();
api.get('/api/sizes',async(_q,r)=>r.json((await pool.query('SELECT * FROM size_options ORDER BY capacity')).rows));
api.put('/api/admin/sizes/:size',async(q,r)=>{
 const b=z.object({capacity:z.number().int().min(1).max(18),fee:count}).parse(q.body);
 await pool.query('INSERT INTO size_options VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET capacity=excluded.capacity,fee=excluded.fee',[text(30).parse(q.params.size),b.capacity,b.fee]);r.json({ok:true});
});
api.get('/api/admin/catalog',async(_q,r)=>r.json((await pool.query('SELECT * FROM catalog ORDER BY id')).rows));
api.post('/api/admin/catalog',async(q,r)=>{
 const b=z.object({id:z.string().regex(/^[a-z0-9_]{1,48}$/),name:text(80),category:z.enum(['FLOWER','WRAPPING','RIBBON']),price:count,stock:count,image:z.string().regex(/^\/assets\/[a-z0-9_-]+\.(webp|png)$/),tags:z.array(z.enum(['인기','시즌'])).max(2).default([])}).parse(q.body);
 await pool.query('INSERT INTO catalog(id,name,category,price,stock,image,tags) VALUES($1,$2,$3,$4,$5,$6,$7)',[b.id,b.name,b.category,b.price,b.stock,b.image,b.tags]);r.status(201).json({id:b.id});
});
api.patch('/api/admin/catalog/:id',async(q,r)=>{
 const b=z.object({stock:count.optional(),price:count.optional()}).refine(v=>v.stock!==undefined||v.price!==undefined).parse(q.body);
 const row=await pool.query('UPDATE catalog SET stock=COALESCE($1,stock),price=COALESCE($2,price) WHERE id=$3 RETURNING id',[b.stock,b.price,q.params.id]);if(!row.rowCount)throw Error('상품을 찾을 수 없습니다.');r.json(row.rows[0]);
});

export default api;
