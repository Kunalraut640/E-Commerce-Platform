// Backend/utils/createTables.js
import {createUserTable} from '../Models/userTable.js'
import {createOrderItemTable} from '../Models/orderItemsTable.js'
import {createOrdersTable} from '../Models/ordersTable.js'
import {createPaymentsTable} from '../Models/paymentsTable.js'
import {createProductReviewsTable} from '../Models/productReviewsTable.js'
import {createShippingInfoTable} from '../Models/shippinginfoTable.js'
import {createProductsTable} from '../Models/productTable.js'

export const createTables=async()=>{
    try{
        await createUserTable();
        await createProductsTable();
        await createOrdersTable();
        await createOrderItemTable();
        await createProductReviewsTable();
        await createShippingInfoTable();
        await createPaymentsTable();
        console.log("✅ All Tables Created Successfully.");
    }catch(error){
        console.error("❌ Error Creating Tables:", error);
    }
}