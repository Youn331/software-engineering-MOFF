import express from 'express';
import {z} from 'zod';
import {pool} from '../bouquet-store-and-auth';
const id=z.string().uuid();
const text=(length:number)=>z.string().trim().min(1).max(length);

const api = express.Router();
api.get('/api/admin/orders',async(_q,r)=>r.json((await pool.query('SELECT * FROM orders ORDER BY created_at DESC')).rows));
const previous:Record<string,string[]>={ORDER_CONFIRMED:['PAYMENT_COMPLETED','DEMO_CONFIRMED'],IN_PRODUCTION:['ORDER_CONFIRMED'],PREPARING_SHIPMENT:['IN_PRODUCTION'],IN_TRANSIT:['PREPARING_SHIPMENT'],DELIVERED:['IN_TRANSIT']};
api.patch('/api/admin/orders/:id/status',async(q,r)=>{
 const b=z.object({status:z.enum(['ORDER_CONFIRMED','IN_PRODUCTION','PREPARING_SHIPMENT','IN_TRANSIT','DELIVERED']),trackingNumber:text(80).optional()}).parse(q.body);
 const result=await pool.query('UPDATE orders SET status=$1,tracking_number=coalesce($2,tracking_number) WHERE id=$3 AND status=ANY($4) RETURNING status',[b.status,b.trackingNumber,id.parse(q.params.id),previous[b.status]]);if(!result.rowCount)throw Error('주문 상태 전환을 확인해주세요.');r.json(result.rows[0]);
});

export default api;
