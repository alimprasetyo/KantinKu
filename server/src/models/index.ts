import { sequelize } from '../config/database';
import { Admin } from './Admin';
import { Category } from './Category';
import { Product } from './Product';
import { Order } from './Order';
import { OrderItem } from './OrderItem';

// Relasi Category <-> Product
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Relasi Order <-> OrderItem
Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  as: 'items',
  onDelete: 'CASCADE',
});
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// Relasi Product <-> OrderItem
Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

export { sequelize, Admin, Category, Product, Order, OrderItem };
