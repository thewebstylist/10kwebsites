/* =====================================================================
   YES CHEF STERLING! — BUSINESS CONTENT
   ---------------------------------------------------------------------
   Edit this one file to change names, prices, menus, classes, hours
   and table seat counts. Both the 3D tour and the Classic View read
   from here, so a change made once shows up everywhere.

   `sample: true` marks content that is DEMONSTRATION ONLY. The site
   shows a "Sample" tag next to it. When you replace an item with real
   details, set `sample: false` (or delete the line) and the tag goes.
   ===================================================================== */

export const BRAND = {
  name: 'Yes Chef Sterling!',
  tagline: 'Pasadena’s chef’s table — brought to yours.',
  city: 'Pasadena, California',
  services: ['Restaurant', 'Private Chef', 'Catering', 'Classes', 'Meal Prep'],
  timeZone: 'America/Los_Angeles',
  timeZoneLabel: 'Pacific Time (Pasadena, CA)',
  // Shown on the Contact panel. Replace with your real details.
  address: { text: 'Street address coming soon · Pasadena, CA', sample: true },
  phone: { text: '(626) 555-0142', sample: true },
  email: { text: 'hello@yeschefsterling.example', sample: true },
  hours: {
    sample: true,
    rows: [
      ['Monday', 'Closed'],
      ['Tuesday – Thursday', '5:00 – 10:00 pm'],
      ['Friday – Saturday', '5:00 – 11:00 pm'],
      ['Sunday', '4:00 – 9:00 pm'],
    ],
  },
};

export const CHEF = {
  name: 'Chef Sterling',
  // Put a real headshot at assets/img/chef-sterling.webp and set this to that path.
  photo: null,
  bio: {
    sample: true,
    text:
      'Chef Sterling cooks with fire, copper and whatever the Pasadena farmers markets brought in that morning. ' +
      'The restaurant is the home base — but the same food travels: to your dining room, your event, ' +
      'your weekly fridge, and your own hands in our class studio.',
  },
};

/* Restaurant dishes. Images live in assets/img/. */
export const MENU = {
  sample: true,
  title: 'Tonight’s Menu',
  dishes: [
    { id: 'salad', name: 'Heirloom Tomato & Burrata', desc: 'Farmers-market stone fruit, torn basil, olive oil, flaky salt.', price: '$19', img: 'assets/img/salad.webp' },
    { id: 'scallops', name: 'Seared Diver Scallops', desc: 'Sweet corn purée, brown butter, crisp prosciutto, chive oil.', price: '$32', img: 'assets/img/scallops.webp' },
    { id: 'pappardelle', name: 'Hand-cut Pappardelle', desc: 'Slow-braised short rib ragù, parmesan, basil.', price: '$29', img: 'assets/img/pappardelle.webp' },
    { id: 'branzino', name: 'Wood-fired Whole Branzino', desc: 'Charred Meyer lemon, fennel, garden herbs.', price: '$42', img: 'assets/img/branzino.webp' },
    { id: 'ribeye', name: 'Dry-aged Ribeye', desc: 'Bone-marrow butter, charred shallots, sea salt.', price: '$68', img: 'assets/img/ribeye.webp' },
    { id: 'torte', name: 'Dark Chocolate Torte', desc: 'Salted caramel, torched meringue, vanilla bean ice cream.', price: '$15', img: 'assets/img/torte.webp' },
  ],
};

/* Restaurant tables. `seats` limits the party size on the reservation form.
   The ids match the tables in the 3D dining room (see js/world.js). */
export const TABLES = [
  { id: 'T1', label: 'Table 1', seats: 4, note: 'Near the host stand' },
  { id: 'T2', label: 'Table 2', seats: 4, note: 'Center of the room' },
  { id: 'T3', label: 'Table 3', seats: 4, note: 'Center of the room' },
  { id: 'T4', label: 'Table 4', seats: 4, note: 'Center of the room' },
  { id: 'T5', label: 'Table 5', seats: 4, note: 'Facing the open kitchen' },
  { id: 'T6', label: 'Table 6', seats: 4, note: 'Facing the open kitchen' },
  { id: 'T7', label: 'Table 7', seats: 2, note: 'Two-top by the wine wall' },
  { id: 'B1', label: 'Booth 1', seats: 6, note: 'Leather booth' },
  { id: 'B2', label: 'Booth 2', seats: 6, note: 'Leather booth, kitchen view' },
  { id: 'C1', label: 'Chef’s Counter', seats: 8, note: 'Front-row seats at the open kitchen' },
];

/* Private chef and catering packages. Shown at the Chef's Counter and
   used by the "Book Chef Sterling" form. */
export const PRIVATE_CHEF = {
  sample: true,
  packages: [
    { id: 'date-night', name: 'Intimate Date Night', desc: 'Three courses for two, cooked in your kitchen.', price: '$420 for two', guests: [2, 2] },
    { id: 'chefs-table', name: 'Chef’s Table at Home', desc: 'Four-course tasting menu, served family-style or plated.', price: 'from $165 / guest', guests: [2, 8] },
    { id: 'celebration', name: 'Celebration Dinner', desc: 'Six courses, wine pairing guidance, full service and cleanup.', price: 'from $210 / guest', guests: [6, 14] },
  ],
};

export const CATERING = {
  sample: true,
  packages: [
    { id: 'grazing', name: 'Grazing Table', desc: 'Charcuterie, artisan cheese, seasonal fruit, breads and dips.', price: 'from $28 / guest', guests: [20, 200], img: 'assets/img/grazing.webp' },
    { id: 'passed', name: 'Passed Hors d’Oeuvres', desc: 'Tuna tartare crisps, crab cakes, mushroom crostini and more.', price: 'from $34 / guest', guests: [20, 200], img: 'assets/img/canapes.webp' },
    { id: 'full-service', name: 'Full-service Event', desc: 'Custom menu, staff, rentals and coordination.', price: 'custom quote', guests: [30, 400], img: 'assets/img/privatedinner.webp' },
  ],
};

export const MEAL_PREP = {
  sample: true,
  img: 'assets/img/mealprep.webp',
  plans: [
    { id: 'weekly-5', name: 'Weekly 5', desc: 'Five chef-made meals, delivered Sunday.', price: '$95 / week' },
    { id: 'weekly-10', name: 'Weekly 10', desc: 'Ten meals — lunch and dinner, Monday to Friday.', price: '$180 / week' },
    { id: 'family', name: 'Family Plan', desc: 'Four family dinners, four servings each.', price: '$240 / week' },
  ],
};

/* Cooking classes. `day` is 0=Sunday … 6=Saturday; the site lists the
   next few upcoming dates automatically. */
export const CLASSES = {
  sample: true,
  img: 'assets/img/class.webp',
  list: [
    { id: 'pasta', name: 'Fresh Pasta from Scratch', desc: 'Mix, roll and cut three shapes, then sit down to eat them.', price: '$95 / person', day: 6, time: '11:00 am', length: '2.5 hrs' },
    { id: 'knife', name: 'Knife Skills 101', desc: 'Grip, sharpen and cut like a line cook. Knife included.', price: '$75 / person', day: 3, time: '6:30 pm', length: '2 hrs' },
    { id: 'steak', name: 'Steakhouse at Home', desc: 'Dry-aging, the perfect sear, pan sauces and sides.', price: '$115 / person', day: 5, time: '6:30 pm', length: '3 hrs' },
    { id: 'seafood', name: 'Date Night: Seafood', desc: 'Scallops, whole fish and a dessert — cooked as a pair.', price: '$190 / couple', day: 6, time: '6:00 pm', length: '3 hrs' },
  ],
};

/* Where each 3D destination sends you. Used by menus and "Go to". */
export const DESTINATIONS = [
  { id: 'host', name: 'Host Stand', blurb: 'Welcome, hours and contact' },
  { id: 'dining', name: 'Dining Room', blurb: 'Pick a table to reserve' },
  { id: 'counter', name: 'Chef’s Counter', blurb: 'Book Chef Sterling' },
  { id: 'studio', name: 'Class Studio', blurb: 'Join a cooking class' },
  { id: 'pantry', name: 'Pantry', blurb: 'Catering & meal prep' },
];
