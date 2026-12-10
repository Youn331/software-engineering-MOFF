import express from 'express';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {auth, pool} from '../bouquet-store-and-auth';
const id=z.string().uuid();
const text=(length:number)=>z.string().trim().min(1).max(length);
const phone=z.string().regex(/^0[0-9-]{9,13}$/);

const api = express.Router();
api.patch('/api/me',auth,async(q,r)=>{
 const data=z.object({name:text(40),phone}).parse(q.body);
 r.json((await pool.query('UPDATE users SET name=$1,phone=$2 WHERE id=$3 RETURNING name,email,phone',[data.name,data.phone,q.session.userId])).rows[0]);
});
api.get('/api/addresses',auth,async(q,r)=>r.json((await pool.query('SELECT * FROM user_addresses WHERE owner_id=$1',[q.session.userId])).rows));
api.post('/api/addresses',auth,async(q,r)=>{
 const b=z.object({recipient:text(50),phone,address:text(300)}).parse(q.body);
 const row=await pool.query('INSERT INTO user_addresses VALUES($1,$2,$3,$4,$5) RETURNING id',[randomUUID(),q.session.userId,b.recipient,b.phone,b.address]);r.status(201).json(row.rows[0]);
});
api.delete('/api/addresses/:id',auth,async(q,r)=>{await pool.query('DELETE FROM user_addresses WHERE id=$1 AND owner_id=$2',[id.parse(q.params.id),q.session.userId]);r.json({ok:true});});

export default api;
