const cron = require('node-cron');
const knex = require('../db/knex');
const { sendEmail } = require('../services/email');
const { sendLineMessage } = require('../services/line');

// Run daily at 08:00
cron.schedule('0 8 * * *', async () => {
  console.log('Running expiry check...');
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 30);
  const formattedDate = targetDate.toISOString().split('T')[0];

  try {
    const assets = await knex('assets')
      .where('expiry_date', '<=', formattedDate)
      .whereNull('deleted_at')
      .where('status', '!=', 'Expired');

    for (const asset of assets) {
      if (asset.last_notified_at) {
        const lastNotified = new Date(asset.last_notified_at);
        const diffDays = (new Date() - lastNotified) / (1000 * 60 * 60 * 24);
        if (diffDays < 7) continue; // Only notify once a week
      }

      const msg = `Alert: ${asset.name} expires on ${asset.expiry_date}`;
      if (asset.owner_email) await sendEmail(asset.owner_email, 'Expiry Alert', msg);
      if (asset.line_user_id) await sendLineMessage(asset.line_user_id, msg);
      
      await knex('assets').where('id', asset.id).update({
        status: 'Expiring Soon',
        last_notified_at: new Date()
      });
    }
  } catch (error) {
    console.error('Job error:', error);
  }
});