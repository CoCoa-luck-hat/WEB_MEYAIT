const line = require('@line/bot-sdk');

const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET || 'dummy'
};

const client = new line.messagingApi.MessagingApiClient({
  channelAccessToken: config.channelAccessToken
});

exports.sendLineMessage = async (userId, text) => {
  try {
    await client.pushMessage({
      to: userId,
      messages: [{ type: 'text', text }]
    });
  } catch (error) {
    console.error('Failed to send LINE message:', error);
  }
};