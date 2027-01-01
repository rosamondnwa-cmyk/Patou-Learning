(function () {
  const list = document.getElementById('listening-list');
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function videoId(link) {
    const match = String(link).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);
    return match ? match[1] : null;
  }
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  listeningVideos.forEach(video => {
    const id = videoId(video.link);
    if (!id) return;
    const block = el('article', 'listening-video');
    block.appendChild(el('h4', '', video.title + ' · ' + video.level));
    const frame = el('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    frame.title = video.title;
    frame.loading = 'lazy';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    block.appendChild(frame);
    video.questions.forEach(item => {
      block.appendChild(el('p', 'activity-question', item.question));
      const grid = el('div', 'answer-grid');
      const feedback = el('p', 'activity-feedback');
      feedback.setAttribute('aria-live', 'polite');
      const options = shuffle(item.answers.map((text, i) => ({ text, right: i === 0 })));
      const buttons = options.map(option => {
        const button = el('button', 'answer-option', option.text);
        button.type = 'button';
        button.addEventListener('click', () => {
          buttons.forEach((other, i) => {
            other.disabled = true;
            if (options[i].right) other.classList.add('correct');
          });
          if (!option.right) button.classList.add('incorrect');
          feedback.textContent = option.right ? 'Correct!' : 'Not quite. The correct answer is highlighted.';
          feedback.className = 'activity-feedback ' + (option.right ? 'good' : 'try-again');
          recordAnswer(option.right);
        });
        grid.appendChild(button);
        return button;
      });
      block.append(grid, feedback);
    });
    list.appendChild(block);
  });
  if (!list.children.length) list.appendChild(el('p', 'activity-feedback', 'New listening videos will appear here.'));
})();
