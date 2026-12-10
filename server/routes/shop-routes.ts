import express from 'express';
import {auth, pool} from '../bouquet-store-and-auth';
import profileAndAddressRoutes from './profile-and-address-routes';
import catalogAndSizeManagementRoutes from './catalog-and-size-management-routes';
import orderManagementRoutes from './order-management-routes';
import faqAndInquiryRoutes from './faq-and-inquiry-routes';
import accountAndCatalogRoutes from './account-and-catalog-routes';
import savedDesignRoutes from './saved-design-routes';
import shoppingCartRoutes from './shopping-cart-routes';
import orderAndPaymentRoutes from './order-and-payment-routes';

const api = express.Router();
const admin:express.RequestHandler=async(req,res,next)=>{
 const user=await pool.query("SELECT role FROM users WHERE id=$1",[req.session.userId]);
 if(user.rows[0]?.role!=='ADMIN'){res.status(403).json({error:'관리자 권한이 필요합니다.'});return;}
 next();
};
api.use('/api/admin',auth,admin);
api.use(profileAndAddressRoutes);
api.use(catalogAndSizeManagementRoutes);
api.use(orderManagementRoutes);
api.use(faqAndInquiryRoutes);
api.use(accountAndCatalogRoutes);
api.use(savedDesignRoutes);
api.use(shoppingCartRoutes);
api.use(orderAndPaymentRoutes);
export default api;
