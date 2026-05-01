const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Theatre = require('./models/Theatre');
const Screen = require('./models/Screen');
const Show = require('./models/Show');
const FoodItem = require('./models/FoodItem');
const bcrypt = require('bcryptjs');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/moviebooking');
    console.log('MongoDB Connected – Seeding data...');

    await User.deleteMany();
    await Movie.deleteMany();
    await Theatre.deleteMany();
    await Screen.deleteMany();
    await Show.deleteMany();
    await FoodItem.deleteMany();

    const hashedPassword = await bcrypt.hash('123456', 10);

    // ── Users ──────────────────────────────────────────────
    const users = await User.insertMany([
      { name: 'Super Admin',   email: 'admin@cinetick.com',   password: hashedPassword, role: 'admin' },
      { name: 'Theatre Owner', email: 'theatre@cinetick.com', password: hashedPassword, role: 'theatre' },
      { name: 'Test User',     email: 'user@cinetick.com',    password: hashedPassword, role: 'user' },
    ]);

    // ── Movies ─────────────────────────────────────────────
    const movies = await Movie.insertMany([
      {
        title: 'Avengers: Endgame',
        description: 'After the devastating events of Infinity War, the remaining Avengers assemble to reverse Thanos actions and restore balance to the universe.',
        language: 'English, Hindi',
        genre: 'Action, Sci-Fi',
        duration: 181,
        rating: 'U/A',
        release_date: '2019-04-26',
        poster_url: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=500&h=750&fit=crop',
        trailer_url: 'https://www.youtube.com/watch?v=TcMBFSGVi1c',
        cast: ['Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo', 'Chris Hemsworth', 'Scarlett Johansson'],
      },
      {
        title: 'Inception',
        description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into a CEO\'s mind.',
        language: 'English',
        genre: 'Sci-Fi, Thriller',
        duration: 148,
        rating: 'U/A',
        release_date: '2010-07-16',
        poster_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=750&fit=crop',
        trailer_url: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
        cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy', 'Ken Watanabe'],
      },
      {
        title: 'The Dark Knight',
        description: 'Batman faces the Joker, a criminal mastermind who wants to plunge Gotham City into anarchy, testing the hero\'s commitment to justice.',
        language: 'English, Hindi',
        genre: 'Action, Drama',
        duration: 152,
        rating: 'U/A',
        release_date: '2008-07-18',
        poster_url: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=500&h=750&fit=crop',
        trailer_url: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
        cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine', 'Maggie Gyllenhaal'],
      },
      {
        title: 'Interstellar',
        description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival on a distant planet.',
        language: 'English',
        genre: 'Sci-Fi, Adventure',
        duration: 169,
        rating: 'U/A',
        release_date: '2014-11-07',
        poster_url: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=500&h=750&fit=crop',
        trailer_url: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
        cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine'],
      },
    ]);

    // ── Theatres ───────────────────────────────────────────
    const theatres = await Theatre.insertMany([
      {
        name: 'PVR: Icon',
        city: 'Bangalore',
        address: 'VR Mall, Whitefield Road, Bangalore – 560066',
        owner: users[1]._id,
        is_approved: true,
      },
    ]);

    // ── Screens ────────────────────────────────────────────
    const screens = await Screen.insertMany([
      {
        theatre: theatres[0]._id,
        name: 'Screen 1 (IMAX)',
        seating_capacity: 150,
        layout: { rows: 10, cols: 15, vip_rows: 2 },
      },
      {
        theatre: theatres[0]._id,
        name: 'Screen 2 (3D)',
        seating_capacity: 100,
        layout: { rows: 8, cols: 12, vip_rows: 2 },
      },
    ]);

    // ── Shows (today & tomorrow) ──────────────────────────
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    await Show.insertMany([
      {
        screen: screens[0]._id,
        movie: movies[0]._id,
        date: today,
        start_time: '10:30 AM',
        prices: { normal: 200, vip: 400 },
        booked_seats: ['A1', 'A2', 'B5', 'C3'],
      },
      {
        screen: screens[0]._id,
        movie: movies[0]._id,
        date: today,
        start_time: '02:00 PM',
        prices: { normal: 220, vip: 450 },
        booked_seats: [],
      },
      {
        screen: screens[1]._id,
        movie: movies[1]._id,
        date: today,
        start_time: '11:00 AM',
        prices: { normal: 180, vip: 350 },
        booked_seats: ['A3', 'A4'],
      },
      {
        screen: screens[0]._id,
        movie: movies[2]._id,
        date: tomorrow,
        start_time: '06:30 PM',
        prices: { normal: 250, vip: 500 },
        booked_seats: [],
      },
      {
        screen: screens[1]._id,
        movie: movies[3]._id,
        date: tomorrow,
        start_time: '09:00 PM',
        prices: { normal: 200, vip: 400 },
        booked_seats: [],
      },
    ]);

    // ── Food Items ────────────────────────────────────────
    await FoodItem.insertMany([
      { theatre: theatres[0]._id, name: 'Large Popcorn (Salted)',   category: 'Popcorn',   price: 250 },
      { theatre: theatres[0]._id, name: 'Large Popcorn (Caramel)',  category: 'Popcorn',   price: 280 },
      { theatre: theatres[0]._id, name: 'Pepsi Large',              category: 'Beverages', price: 140 },
      { theatre: theatres[0]._id, name: 'Mango Frooti',             category: 'Beverages', price: 100 },
      { theatre: theatres[0]._id, name: 'Nachos with Salsa',        category: 'Snacks',    price: 200 },
      { theatre: theatres[0]._id, name: 'Veg Combo (Popcorn+Pepsi)',category: 'Combos',    price: 350 },
    ]);

    console.log('✅ All data seeded successfully!');
    console.log('\n── Login Credentials ──────────────────────');
    console.log('Admin:   admin@cinetick.com   / 123456');
    console.log('Theatre: theatre@cinetick.com / 123456');
    console.log('User:    user@cinetick.com    / 123456');
    process.exit();
  } catch (error) {
    console.error('❌ Seed Error:', error);
    process.exit(1);
  }
};

seedData();
