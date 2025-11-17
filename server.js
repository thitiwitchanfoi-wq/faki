const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { pool, initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

let isReady = false;

async function ensureDbReady() {
  if (!isReady) {
    await initDatabase();
    isReady = true;
  }
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatMonth(monthStr) {
  if (!monthStr) return '';
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
  const parts = monthStr.split('-');
  if (parts.length === 2) {
    const monthIndex = parseInt(parts[1], 10) - 1;
    return `${monthNames[monthIndex]} ${parts[0]}`;
  }
  return monthStr;
}

function normalizeAndValidateDate(rawDate) {
  if (!rawDate) return null;
  const trimmed = rawDate.trim();
  
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(trimmed + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    const normalized = d.toISOString().split('T')[0];
    if (normalized !== trimmed) return null;
    return trimmed;
  }
  
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    const parts = trimmed.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const d = new Date(isoDate + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    if (d.getDate() !== day || d.getMonth() + 1 !== month || d.getFullYear() !== year) {
      return null;
    }
    return isoDate;
  }
  
  const d = new Date(trimmed);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().split('T')[0];
}

app.post('/api/sales/add', async (req, res) => {
  await ensureDbReady();
  const { sale_date, item, amount, profit, category_id } = req.body;
  if (!item || !amount || parseFloat(amount) <= 0) {
    return res.redirect('/?error=' + encodeURIComponent('กรุณากรอกชื่อสินค้าและยอดที่ถูกต้อง'));
  }
  try {
    await pool.query(
      'INSERT INTO sales (sale_date, item, amount, profit, category_id, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
      [
        sale_date || new Date().toISOString().split('T')[0],
        item,
        parseFloat(amount),
        parseFloat(profit || 0),
        category_id ? parseInt(category_id) : null,
        new Date().toISOString()
      ]
    );
    res.redirect('/');
  } catch (error) {
    console.error('Error adding sale:', error);
    res.redirect('/?error=' + encodeURIComponent('เกิดข้อผิดพลาด'));
  }
});

app.post('/api/sales/update', async (req, res) => {
  await ensureDbReady();
  const { id, sale_date, item, amount, profit, category_id } = req.body;
  if (!item || !amount || parseFloat(amount) <= 0) {
    return res.redirect('/?error=' + encodeURIComponent('กรุณากรอกชื่อสินค้าและยอดที่ถูกต้อง'));
  }
  try {
    await pool.query(
      'UPDATE sales SET sale_date = $1, item = $2, amount = $3, profit = $4, category_id = $5 WHERE id = $6',
      [sale_date, item, parseFloat(amount), parseFloat(profit || 0), category_id ? parseInt(category_id) : null, parseInt(id)]
    );
    res.redirect('/');
  } catch (error) {
    console.error('Error updating sale:', error);
    res.redirect('/?error=' + encodeURIComponent('เกิดข้อผิดพลาด'));
  }
});

app.post('/api/sales/delete', async (req, res) => {
  await ensureDbReady();
  const { id } = req.body;
  try {
    await pool.query('DELETE FROM sales WHERE id = $1', [parseInt(id)]);
    res.redirect('/');
  } catch (error) {
    console.error('Error deleting sale:', error);
    res.redirect('/?error=' + encodeURIComponent('เกิดข้อผิดพลาด'));
  }
});

app.post('/api/categories/add', async (req, res) => {
  await ensureDbReady();
  const { name } = req.body;
  if (!name || name.trim() === '') {
    return res.redirect('/?page=categories&error=' + encodeURIComponent('กรุณากรอกชื่อหมวดหมู่'));
  }
  try {
    await pool.query(
      'INSERT INTO categories (name, created_at) VALUES ($1, $2)',
      [name.trim(), new Date().toISOString()]
    );
    res.redirect('/?page=categories&success=' + encodeURIComponent('เพิ่มหมวดหมู่เรียบร้อย'));
  } catch (error) {
    res.redirect('/?page=categories&error=' + encodeURIComponent('มีหมวดหมู่นี้อยู่แล้ว'));
  }
});

app.post('/api/categories/delete', async (req, res) => {
  await ensureDbReady();
  const { id } = req.body;
  try {
    const countResult = await pool.query('SELECT COUNT(*) as count FROM sales WHERE category_id = $1', [parseInt(id)]);
    
    if (parseInt(countResult.rows[0].count) > 0) {
      return res.redirect('/?page=categories&error=' + encodeURIComponent('ไม่สามารถลบหมวดหมู่นี้ได้ เนื่องจากมีรายการขายที่ใช้หมวดหมู่นี้อยู่'));
    }
    
    await pool.query('DELETE FROM categories WHERE id = $1', [parseInt(id)]);
    res.redirect('/?page=categories&success=' + encodeURIComponent('ลบหมวดหมู่เรียบร้อย'));
  } catch (error) {
    console.error('Error deleting category:', error);
    res.redirect('/?page=categories&error=' + encodeURIComponent('เกิดข้อผิดพลาด'));
  }
});

app.get('/', async (req, res) => {
  await ensureDbReady();
  try {
    const page = req.query.page || 'home';
    const error = req.query.error || null;
    const success = req.query.success || null;
    const filterCategoryId = req.query.category_id ? parseInt(req.query.category_id) : null;

    const categoriesResult = await pool.query('SELECT * FROM categories ORDER BY name');
    const categories = categoriesResult.rows;

    let salesQuery = 'SELECT s.*, c.name as category_name FROM sales s LEFT JOIN categories c ON s.category_id = c.id';
    const salesParams = [];
    
    if (filterCategoryId) {
      salesQuery += ' WHERE s.category_id = $1';
      salesParams.push(filterCategoryId);
    }
    
    salesQuery += ' ORDER BY s.id DESC LIMIT 100';
    const salesResult = await pool.query(salesQuery, salesParams);
    const sales = salesResult.rows;

    let dailyQuery = `
      SELECT sale_date, SUM(amount) as total_sales, SUM(profit) as total_profit 
      FROM sales`;
    const dailyParams = [];
    
    if (filterCategoryId) {
      dailyQuery += ' WHERE category_id = $1';
      dailyParams.push(filterCategoryId);
    }
    
    dailyQuery += ` GROUP BY sale_date ORDER BY sale_date DESC LIMIT 30`;
    const dailyResult = await pool.query(dailyQuery, dailyParams);
    const daily = dailyResult.rows;

    let dailyOverview = null;
    if (req.query.overview === '1' && page === 'day') {
      let overviewQuery = `
        SELECT sale_date, SUM(amount) as total_sales, SUM(profit) as total_profit 
        FROM sales`;
      const overviewParams = [];
      
      if (filterCategoryId) {
        overviewQuery += ' WHERE category_id = $1';
        overviewParams.push(filterCategoryId);
      }
      
      overviewQuery += ' GROUP BY sale_date ORDER BY sale_date ASC';
      const overviewResult = await pool.query(overviewQuery, overviewParams);
      dailyOverview = overviewResult.rows;
    }

    let monthlyQuery = `
      SELECT TO_CHAR(sale_date, 'YYYY-MM') as month, SUM(amount) as total_sales, SUM(profit) as total_profit 
      FROM sales`;
    const monthlyParams = [];
    
    if (filterCategoryId) {
      monthlyQuery += ' WHERE category_id = $1';
      monthlyParams.push(filterCategoryId);
    }
    
    monthlyQuery += ' GROUP BY TO_CHAR(sale_date, \'YYYY-MM\') ORDER BY month DESC LIMIT 24';
    const monthlyResult = await pool.query(monthlyQuery, monthlyParams);
    const monthly = monthlyResult.rows;

    let grandTotalQuery = `
      SELECT 
        SUM(amount) as total_sales, 
        SUM(profit) as total_profit,
        COUNT(*) as total_records
      FROM sales`;
    const grandTotalParams = [];
    
    if (filterCategoryId) {
      grandTotalQuery += ' WHERE category_id = $1';
      grandTotalParams.push(filterCategoryId);
    }
    
    const grandTotalResult = await pool.query(grandTotalQuery, grandTotalParams);
    const grandTotal = grandTotalResult.rows[0];

    let allDailySummary = null;
    if (req.query.summary === '1') {
      let summaryQuery = `
        SELECT sale_date, SUM(amount) as total_sales, SUM(profit) as total_profit 
        FROM sales`;
      const summaryParams = [];
      
      if (filterCategoryId) {
        summaryQuery += ' WHERE category_id = $1';
        summaryParams.push(filterCategoryId);
      }
      
      summaryQuery += ' GROUP BY sale_date ORDER BY sale_date DESC';
      const summaryResult = await pool.query(summaryQuery, summaryParams);
      allDailySummary = summaryResult.rows;
    }

    let detailSales = null;
    let detailTitle = null;

    if (page === 'day' && req.query.date) {
      const selectedDateIso = normalizeAndValidateDate(req.query.date);

      if (selectedDateIso) {
        let detailQuery = 'SELECT s.*, c.name as category_name FROM sales s LEFT JOIN categories c ON s.category_id = c.id WHERE s.sale_date = $1';
        const detailParams = [selectedDateIso];
        
        if (filterCategoryId) {
          detailQuery += ' AND s.category_id = $2';
          detailParams.push(filterCategoryId);
        }
        
        detailQuery += ' ORDER BY s.id DESC';
        const detailResult = await pool.query(detailQuery, detailParams);
        detailSales = detailResult.rows;
        if (detailSales.length > 0) {
          detailTitle = 'รายละเอียดวันที่ ' + selectedDateIso;
        } else {
          detailSales = null;
        }
      }
    } else if (page === 'month' && req.query.month) {
      const selectedMonth = req.query.month;
      let detailQuery = 'SELECT s.*, c.name as category_name FROM sales s LEFT JOIN categories c ON s.category_id = c.id WHERE TO_CHAR(s.sale_date, \'YYYY-MM\') = $1';
      const detailParams = [selectedMonth];
      
      if (filterCategoryId) {
        detailQuery += ' AND s.category_id = $2';
        detailParams.push(filterCategoryId);
      }
      
      detailQuery += ' ORDER BY s.sale_date DESC';
      const detailResult = await pool.query(detailQuery, detailParams);
      detailSales = detailResult.rows;
      if (detailSales.length > 0) {
        detailTitle = 'รายละเอียดเดือน ' + selectedMonth;
      } else {
        detailSales = null;
      }
    }

    let editSale = null;
    if (page === 'edit' && req.query.id) {
      const editResult = await pool.query(
        'SELECT s.*, c.name as category_name FROM sales s LEFT JOIN categories c ON s.category_id = c.id WHERE s.id = $1 LIMIT 1',
        [parseInt(req.query.id)]
      );
      editSale = editResult.rows[0] || null;
      if (!editSale) {
        return res.redirect('/');
      }
    }

    const dailyList = dailyOverview || daily;
    const filterDate = (page === 'day' && req.query.date) ? req.query.date : null;
    const filterMonth = (page === 'month' && req.query.month) ? req.query.month : null;

    res.render('index', {
      page,
      error,
      success,
      sales,
      daily: dailyList,
      monthly,
      grandTotal,
      allDailySummary,
      detailSales,
      detailTitle,
      editSale,
      filterDate,
      filterMonth,
      filterCategoryId,
      categories,
      query: req.query,
      formatDate,
      formatMonth,
      currentDate: new Date().toISOString().split('T')[0],
      currentMonth: new Date().toISOString().substring(0, 7)
    });
  } catch (error) {
    console.error('Error in main route:', error);
    res.status(500).send('Internal Server Error');
  }
});

if (process.env.NODE_ENV !== 'production') {
  initDatabase()
    .then(() => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
      });
    })
    .catch(err => {
      console.error('Failed to initialize database:', err);
      process.exit(1);
    });
}

module.exports = app;
