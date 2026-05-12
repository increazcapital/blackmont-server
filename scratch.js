async function test() {
  try {
    const form = new FormData();
    form.append('title', 'Test Newsroom');
    form.append('excerpt', 'Test excerpt');
    // fake image
    const blob = new Blob(['hello'], { type: 'image/png' });
    form.append('image', blob, 'test.png');

    const res = await fetch('http://localhost:5001/api/admin/insights/newsroom', {
      method: 'POST',
      body: form,
      // No auth token because server might have it disabled or we will see 401
    });

    const text = await res.text();
    console.log(res.status, text);
  } catch (err) {
    console.error(err);
  }
}
test();
