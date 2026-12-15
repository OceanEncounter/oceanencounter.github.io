const tour = document.querySelector('#tour');
const views = [
  ['explore', 'What did you spot?', 'Browse reef fish, turtles and rays by photo, or search by name. Tap the plus sign to log a sighting.', 'Explore showing marine life categories and a photo grid of six species.'],
  ['dive', 'Log the little details.', 'Three turtles or just one? Keep a count for each species alongside your dive site, gear and notes.', 'A dive at Blue Hole in Dahab with five species and their counts.'],
  ['sessions', 'Go back to that day.', 'Look through your dives by date. A row of photos brings back the animals you saw together.', 'Memories organized by date, with a row of sightings for each session.'],
  ['species', 'Build your species list.', 'See every species you’ve logged in color. The ones you have yet to spot are waiting in gray.', 'The Species view separates ten recorded species from those not yet seen.']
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
