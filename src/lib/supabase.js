import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  'https://ravhjjwcrngxhgzxrjls.supabase.co';

const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhdmhqandjcm5neGhnenhyamxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyOTAwMjQsImV4cCI6MjA5Nzg2NjAyNH0.mW3wFbzXPpaV7JFindbe0CvhinwwIf_RYK75t1JsIRc';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
// =====================================================
// MENU
// =====================================================

export async function fetchMenus() {
  const { data, error } = await supabase
    .from('menus')
    .select('*')
    .eq('is_available', true)
    .order('category', { ascending: true });

  if (error) {
    console.error('Fetch Menu Error:', error);
    return [];
  }

  return data || [];
}

// =====================================================
// CREATE ORDER
// =====================================================

export async function createOrder(orderData, cartItems) {
  try {
    // Simpan order utama
    const { data: newOrder, error: orderError } =
      await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();

    if (orderError) {
  console.error('Create Order Error:', orderError);
  alert(JSON.stringify(orderError));
  return null;
}

    // Simpan detail item
    console.log("CART ITEMS:", cartItems);

console.log("CART ITEMS:", cartItems);

const orderItems = cartItems.map(item => ({
  order_id: newOrder.id,
  menu_id: item.id,
  name: item.name,
  price: item.price,
  quantity: item.quantity || item.qty || 1
}));

    const { error: itemError } =
      await supabase
        .from('order_items')
        .insert(orderItems);

    if (itemError) {
  console.error('Order Item Error:', itemError);
  alert(JSON.stringify(itemError));
  return null;
}

    return newOrder;
  } catch (err) {
    console.error(err);
    return null;
  }
}

// =====================================================
// GET ALL ORDERS
// =====================================================

export async function fetchAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .order('created_at', {
      ascending: false
    });

  if (error) {
    console.error(error);
    return [];
  }

  return data || [];
}

// =====================================================
// GET ORDER BY IDS
// =====================================================

export async function fetchOrdersByIds(ids) {
  if (!ids || ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .in('id', ids)
    .order('created_at', {
      ascending: false
    });

  if (error) {
    console.error(error);
    return [];
  }

  return data || [];
}

// =====================================================
// UPDATE STATUS
// =====================================================

export async function updateOrderStatus(
  orderId,
  status
) {
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId);

  if (error) {
    console.error(error);
    return false;
  }

  return true;
}

// =====================================================
// SELESAIKAN PESANAN
// =====================================================

export async function markOrderDone(orderId) {
  return await updateOrderStatus(
    orderId,
    'Selesai'
  );
}

// =====================================================
// BATALKAN PESANAN
// =====================================================

export async function cancelOrder(orderId) {
  return await updateOrderStatus(
    orderId,
    'Dibatalkan'
  );
}

// =====================================================
// KURSI TERPAKAI
// =====================================================

export async function fetchOccupiedSeats() {
  const { data, error } = await supabase
    .from('orders')
    .select('seat_number')
    .in('status', [
      'Pending',
      'Diproses'
    ]);

  if (error) {
    console.error(error);
    return [];
  }

  return data.map(item => item.seat_number);
}

// =====================================================
// TOTAL PENDAPATAN
// =====================================================

export async function fetchTotalRevenue() {
  const { data, error } = await supabase
    .from('orders')
    .select('total_price')
    .eq('status', 'Selesai');

  if (error) {
    console.error(error);
    return 0;
  }

  return data.reduce(
    (sum, order) =>
      sum + (order.total_price || 0),
    0
  );
}

// =====================================================
// TOTAL ORDER
// =====================================================

export async function fetchTotalOrders() {
  const { count, error } = await supabase
    .from('orders')
    .select('*', {
      count: 'exact',
      head: true
    });

  if (error) {
    console.error(error);
    return 0;
  }

  return count || 0;
}

// =====================================================
// ORDER HARI INI
// =====================================================

export async function fetchTodayOrders() {
  const today = new Date()
    .toISOString()
    .split('T')[0];

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(*)
    `)
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`)
    .order('created_at', {
      ascending: false
    });

  if (error) {
    console.error(error);
    return [];
  }

  return data || [];
}

// =====================================================
// MANAJEMEN MENU (ADMIN) baru
// =====================================================

/**
 * Mengambil semua menu dari database tanpa filter 'is_available' 
 * agar admin bisa melihat seluruh daftar menu untuk dikelola.
 */
export async function fetchMenusFromDB() {
  const { data, error } = await supabase
    .from('menus')
    .select('*')
    .order('category', { ascending: true });

  if (error) {
    console.error('Fetch Menus From DB Error:', error);
    return [];
  }

  return data || [];
}

/**
 * Menambahkan data menu baru langsung ke tabel 'menus' di Supabase
 */
export async function addMenuToDB(menuData) {
  try {
    const { data, error } = await supabase
      .from('menus')
      .insert([menuData])
      .select();

    if (error) {
      console.error('Add Menu Error:', error);
      return null;
    }

    return data ? data[0] : null;
  } catch (err) {
    console.error('Add Menu Exception:', err);
    return null;
  }
}

/**
 * Menghapus menu dari database berdasarkan ID uniknya
 */
export async function deleteMenuFromDB(id) {
  try {
    const { error } = await supabase
      .from('menus')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete Menu Error:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Delete Menu Exception:', err);
    return false;
  }
}