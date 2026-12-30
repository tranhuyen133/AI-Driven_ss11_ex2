import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('hủy các buổi còn lại từ giữa chuỗi chỉ hủy buổi đang chọn và các buổi sau đó', async () => {
  const createRes = await app.book({
    date: '2099-07-06',
    title: 'Họp chuỗi hủy giữa',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createRes.status, 201);

  const items = (await app.listBookings()).filter((item) => item.title === 'Họp chuỗi hủy giữa');
  assert.equal(items.length, 3);

  const cancelRes = await app.api(`/api/bookings/${items[1].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(cancelRes.body.cancelledIds, [items[1].id, items[2].id]);

  const afterCancel = (await app.listBookings()).filter((item) => item.title === 'Họp chuỗi hủy giữa');
  assert.equal(afterCancel[0].status, 'booked');
  assert.equal(afterCancel[1].status, 'cancelled');
  assert.equal(afterCancel[2].status, 'cancelled');
});

test('đặt các tuần còn trống (skipConflicts) bỏ qua tuần trùng và chỉ lưu tuần trống', async () => {
  assert.equal((await app.book({date: '2099-08-10', title: 'Lịch chặn sẵn'})).status, 201);

  const response = await app.book({
    date: '2099-08-03',
    title: 'Chuỗi bỏ qua trùng',
    repeatWeekly: true,
    weeks: 3,
    skipConflicts: true,
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.createdCount, 2);
  assert.deepEqual(response.body.dates, ['2099-08-03', '2099-08-17']);

  const saved = (await app.listBookings()).filter((item) => item.title === 'Chuỗi bỏ qua trùng');
  assert.equal(saved.length, 2);
  assert.deepEqual(saved.map((item) => item.date), ['2099-08-03', '2099-08-17']);
});

test('số tuần lặp ngoài phạm vi 2..12 hoặc không nguyên bị từ chối với 400', async () => {
  const tooFew = await app.book({date: '2099-09-07', repeatWeekly: true, weeks: 1});
  assert.equal(tooFew.status, 400);

  const tooMany = await app.book({date: '2099-09-07', repeatWeekly: true, weeks: 13});
  assert.equal(tooMany.status, 400);

  const notInt = await app.book({date: '2099-09-07', repeatWeekly: true, weeks: 2.5});
  assert.equal(notInt.status, 400);
});
