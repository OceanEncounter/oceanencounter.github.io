const tour = document.querySelector('#tour');
const views = [
  ['species', 'Watch your collection grow.', 'Add a sighting to bring a species photo to life in color.', 'The Species view shows ten species in color and the rest in gray.'],
  ['explore', 'What did you spot?', 'Find a match by photo, from a tiny mandarin dragonet to a humpback whale.', 'Explore with marine life photos, filters and sighting counts.'],
  ['sessions', 'Back to that day.', 'Revisit a date in Memories to see all the species you spotted together.', 'Memories organized by date, with a row of sightings for each session.'],
  ['dive', 'A few more details.', 'Want to remember the dive, too? Add the site, depth or a note.', 'A dive at Blue Hole in Dahab with five species and their counts.']
];

async function loadView([name, heading, description, alt]) {
  const image = new Image();
  image.alt = alt;
  image.draggable = false;
  image.src = 'assets/' + name + '.webp';
  try {
    await image.decode();
    return {image, heading, description};
  } catch {
    return null;
  }
}

function showTour(views) {
  if (!views.length) return;
  let index = 0;
  const frame = tour.querySelector('.tour-frame');
  const controls = tour.querySelector('.tour-controls');
  const [back, next] = controls.querySelectorAll('button');
  function move(delta) {
    index = (index + delta + views.length) % views.length;
    const view = views[index];
    frame.replaceChildren(view.image);
    tour.querySelector('h2').textContent = view.heading;
    tour.querySelector('p').textContent = view.description;
    controls.querySelector('span').textContent = (index + 1) + ' / ' + views.length;
  }
  back.onclick = () => move(-1);
  next.onclick = () => move(1);
  tour.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let start;
  frame.onpointerdown = event => {
    if (!event.isPrimary) return;
    frame.setPointerCapture(event.pointerId);
    start = event.clientX;
  };
  frame.onpointercancel = () => { start = undefined; };
  frame.onpointerup = event => {
    if (!event.isPrimary || start === undefined) return;
    const distance = event.clientX - start;
    if (Math.abs(distance) > 38) move(distance < 0 ? 1 : -1);
    start = undefined;
  };
  move(0);
  controls.hidden = views.length < 2;
  tour.hidden = false;
}

Promise.all(views.map(loadView)).then(items => showTour(items.filter(Boolean)));
