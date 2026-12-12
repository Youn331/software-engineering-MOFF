import express from 'express';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {auth, pool} from '../bouquet-store-and-auth';
const id=z.string().uuid();
const text=(length:number)=>z.string().trim().min(1).max(length);

const api = express.Router();
api.get('/api/faqs',async(_q,r)=>r.json((await pool.query('SELECT * FROM faq_items ORDER BY category,question')).rows));
api.put('/api/admin/faqs/:id',async(q,r)=>{
 const b=z.object({category:text(60),question:text(300),answer:text(4000)}).parse(q.body);
 await pool.query('INSERT INTO faq_items VALUES($1,$2,$3,$4) ON CONFLICT(id) DO UPDATE SET category=excluded.category,question=excluded.question,answer=excluded.answer',[id.parse(q.params.id),b.category,b.question,b.answer]);r.json({ok:true});
});
api.delete('/api/admin/faqs/:id',async(q,r)=>{await pool.query('DELETE FROM faq_items WHERE id=$1',[id.parse(q.params.id)]);r.json({ok:true});});
api.get('/api/inquiries/mine',auth,async(q,r)=>{
  const result=await pool.query('SELECT id,title,body,answer FROM inquiries WHERE owner_id=$1 ORDER BY created_at DESC',[q.session.userId]);
  r.json(result.rows);
});
api.get('/api/inquiries',async(q,r)=>{
 const rows=await pool.query("SELECT id,title,body,answer,private FROM inquiries WHERE NOT private OR owner_id=$1 OR EXISTS(SELECT 1 FROM users WHERE id=$1 AND role='ADMIN') ORDER BY created_at DESC",[q.session.userId||null]);r.json(rows.rows);
});
api.post('/api/inquiries',auth,async(q,r)=>{
 const b=z.object({title:text(160),body:text(4000),private:z.boolean().default(true),orderId:id.optional()}).parse(q.body);
 const result=await pool.query('INSERT INTO inquiries(id,owner_id,title,body,private,order_id) SELECT $1,$2,$3,$4,$5,$6 WHERE $6::uuid IS NULL OR EXISTS(SELECT 1 FROM orders WHERE owner_id=$2 AND id=$6) RETURNING id',[randomUUID(),q.session.userId,b.title,b.body,b.private,b.orderId]);if(!result.rowCount)throw Error('본인 주문을 선택해주세요.');r.status(201).json(result.rows[0]);
});
api.patch('/api/admin/inquiries/:id/answer',async(q,r)=>{const result=await pool.query('UPDATE inquiries SET answer=$1 WHERE id=$2 RETURNING id',[text(4000).parse(q.body.answer),id.parse(q.params.id)]);if(!result.rowCount)throw Error('문의를 찾을 수 없습니다.');r.json(result.rows[0]);});

export default api;
