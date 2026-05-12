// backend/migrations/[timestamp]_initial_schema.js
exports.up = async function(knex) {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('email').unique().notNullable();
    table.string('password_hash').notNullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable('assets', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('vendor').nullable();
    table.enu('type', ['Domain', 'Hosting', 'SSL', 'Service Contract']).notNullable();
    table.date('start_date').notNullable();
    table.date('expiry_date').notNullable();
    table.string('owner_email').notNullable();
    table.string('line_user_id').nullable();
    table.enu('status', ['Active', 'Expiring Soon', 'Expired', 'Renewed']).defaultTo('Active');
    table.text('notes').nullable();
    table.datetime('last_notified_at').nullable();
    table.datetime('deleted_at').nullable();
    table.timestamps(true, true);
    
    table.index(['expiry_date']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('assets');
  await knex.schema.dropTableIfExists('users');
};