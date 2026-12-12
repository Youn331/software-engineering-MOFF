import express from 'express';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {auth, pool} from '../bouquet-store-and-auth';
const id=z.string().uuid();
const text=(length:number)=>z.string().trim().min(1).max(length);
const phone=z.string().regex(/^0[0-9-]{9,13}$/);

const api = express.Router();
api.patch('/api/me',auth,async(q,r)=>{
 const data=z.object({name:text(40),phone:z.union([phone,z.literal("")]),email:z.string().email().max(200).toLowerCase().optional(),postal:z.string().regex(/^(?:[0-9]{5})?$/).optional(),street:z.string().trim().max(280).optional(),avatar:z.string().max(80000).regex(/^(?:data:image\/jpeg;base64,[A-Za-z0-9+/]+=*)?$/).optional()}).parse(q.body);
 r.json((await pool.query('UPDATE users SET name=$1,phone=$2,email=COALESCE($4,email),postal=COALESCE($5,postal),street=COALESCE($6,street),avatar=COALESCE($7,avatar) WHERE id=$3 RETURNING name,email,phone,postal,street,avatar',[data.name,data.phone,q.session.userId,data.email,data.postal,data.street,data.avatar])).rows[0]);
});
api.get('/api/addresses',auth,async(q,r)=>r.json((await pool.query('SELECT * FROM user_addresses WHERE owner_id=$1',[q.session.userId])).rows));
api.post('/api/addresses',auth,async(q,r)=>{
 const b=z.object({recipient:text(50),phone,address:text(300)}).parse(q.body);
 const row=await pool.query('INSERT INTO user_addresses VALUES($1,$2,$3,$4,$5) RETURNING id',[randomUUID(),q.session.userId,b.recipient,b.phone,b.address]);r.status(201).json(row.rows[0]);
});
api.delete('/api/addresses/:id',auth,async(q,r)=>{await pool.query('DELETE FROM user_addresses WHERE id=$1 AND owner_id=$2',[id.parse(q.params.id),q.session.userId]);r.json({ok:true});});

export default api;
