require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const User   = require('./models/User');
const Book   = require('./models/Book');
const Member = require('./models/Member');
const Issue  = require('./models/Issue');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/library_ms';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear all
  await Promise.all([
    User.deleteMany({}), Book.deleteMany({}),
    Member.deleteMany({}), Issue.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  // ── USERS ─────────────────────────────────────────────────────────
  const [admin, librarian] = await Promise.all([
    User.create({ name:'Admin User',       email:'admin@library.com',     password:'admin123', role:'admin' }),
    User.create({ name:'Jane Librarian',   email:'librarian@library.com', password:'lib123',   role:'librarian' }),
  ]);
  console.log('👤 Users created');

  // ── BOOKS ─────────────────────────────────────────────────────────
  const bookData = [
    { title:'The Great Gatsby',           author:'F. Scott Fitzgerald', isbn:'9780743273565', category:'Fiction',     publisher:'Scribner',          publishYear:1925, totalCopies:4, availableCopies:3, pages:180,  location:'A-01' },
    { title:'To Kill a Mockingbird',      author:'Harper Lee',          isbn:'9780061935466', category:'Fiction',     publisher:'HarperCollins',     publishYear:1960, totalCopies:3, availableCopies:3, pages:281,  location:'A-02' },
    { title:'1984',                       author:'George Orwell',       isbn:'9780451524935', category:'Fiction',     publisher:'Signet Classic',    publishYear:1949, totalCopies:5, availableCopies:4, pages:328,  location:'A-03' },
    { title:'Sapiens',                    author:'Yuval Noah Harari',   isbn:'9780062316097', category:'History',     publisher:'Harper',            publishYear:2011, totalCopies:3, availableCopies:2, pages:443,  location:'B-01' },
    { title:'A Brief History of Time',    author:'Stephen Hawking',     isbn:'9780553380163', category:'Science',     publisher:'Bantam Books',      publishYear:1988, totalCopies:2, availableCopies:2, pages:212,  location:'C-01' },
    { title:'Clean Code',                 author:'Robert C. Martin',    isbn:'9780132350884', category:'Technology',  publisher:'Prentice Hall',     publishYear:2008, totalCopies:4, availableCopies:3, pages:431,  location:'D-01' },
    { title:'The Pragmatic Programmer',   author:'Andrew Hunt',         isbn:'9780201616224', category:'Technology',  publisher:'Addison-Wesley',    publishYear:1999, totalCopies:3, availableCopies:3, pages:352,  location:'D-02' },
    { title:'Thinking, Fast and Slow',    author:'Daniel Kahneman',     isbn:'9780374533557', category:'Philosophy',  publisher:'Farrar Straus',     publishYear:2011, totalCopies:2, availableCopies:1, pages:499,  location:'E-01' },
    { title:'The Lean Startup',           author:'Eric Ries',           isbn:'9780307887894', category:'Education',   publisher:'Crown Business',    publishYear:2011, totalCopies:3, availableCopies:2, pages:336,  location:'F-01' },
    { title:'Meditations',                author:'Marcus Aurelius',     isbn:'9780140449334', category:'Philosophy',  publisher:'Penguin Classics',  publishYear:180,  totalCopies:2, availableCopies:2, pages:256,  location:'E-02' },
    { title:'The Selfish Gene',           author:'Richard Dawkins',     isbn:'9780198788607', category:'Science',     publisher:'Oxford Univ Press', publishYear:1976, totalCopies:2, availableCopies:2, pages:360,  location:'C-02' },
    { title:'Educated',                   author:'Tara Westover',       isbn:'9780399590504', category:'Biography',   publisher:'Random House',      publishYear:2018, totalCopies:3, availableCopies:3, pages:334,  location:'G-01' },
    { title:'Steve Jobs',                 author:'Walter Isaacson',     isbn:'9781451648539', category:'Biography',   publisher:'Simon & Schuster',  publishYear:2011, totalCopies:2, availableCopies:1, pages:656,  location:'G-02' },
    { title:'Atomic Habits',              author:'James Clear',         isbn:'9780735211292', category:'Education',   publisher:'Avery',             publishYear:2018, totalCopies:4, availableCopies:3, pages:320,  location:'F-02' },
    { title:'The Art of War',             author:'Sun Tzu',             isbn:'9780140455526', category:'Philosophy',  publisher:'Penguin Classics',  publishYear:-500, totalCopies:3, availableCopies:3, pages:96,   location:'E-03' },
    { title:'Harry Potter and the Sorcerer\'s Stone', author:'J.K. Rowling', isbn:'9780439708180', category:'Fiction', publisher:'Scholastic',   publishYear:1997, totalCopies:5, availableCopies:4, pages:309,  location:'A-04' },
    { title:'Introduction to Algorithms', author:'Thomas H. Cormen',   isbn:'9780262033848', category:'Technology',  publisher:'MIT Press',         publishYear:2009, totalCopies:3, availableCopies:2, pages:1292, location:'D-03' },
    { title:'The Laws of Medicine',       author:'Siddhartha Mukherjee',isbn:'9781501105401', category:'Medicine',    publisher:'TED Books',         publishYear:2015, totalCopies:2, availableCopies:2, pages:96,   location:'H-01' },
    { title:'Cosmos',                     author:'Carl Sagan',          isbn:'9780345539434', category:'Science',     publisher:'Ballantine Books',  publishYear:1980, totalCopies:2, availableCopies:2, pages:365,  location:'C-03' },
    { title:'The Diary of a Young Girl',  author:'Anne Frank',          isbn:'9780553296983', category:'Biography',   publisher:'Bantam Books',      publishYear:1947, totalCopies:3, availableCopies:3, pages:283,  location:'G-03' },
  ];
  const books = await Book.insertMany(bookData.map(b => ({ ...b, addedBy: admin._id })));
  console.log(`📚 ${books.length} Books created`);

  // ── MEMBERS ───────────────────────────────────────────────────────
  const memberData = [
    { name:'Alice Johnson',  email:'alice@example.com',   phone:'9876543210', memberType:'Student',  department:'Computer Science' },
    { name:'Bob Smith',      email:'bob@example.com',     phone:'9876543211', memberType:'Faculty',  department:'Physics' },
    { name:'Carol White',    email:'carol@example.com',   phone:'9876543212', memberType:'Student',  department:'Mathematics' },
    { name:'David Brown',    email:'david@example.com',   phone:'9876543213', memberType:'Staff',    department:'Administration' },
    { name:'Eva Green',      email:'eva@example.com',     phone:'9876543214', memberType:'Student',  department:'Chemistry' },
    { name:'Frank Miles',    email:'frank@example.com',   phone:'9876543215', memberType:'External', department:'' },
    { name:'Grace Lee',      email:'grace@example.com',   phone:'9876543216', memberType:'Student',  department:'History' },
    { name:'Henry Park',     email:'henry@example.com',   phone:'9876543217', memberType:'Faculty',  department:'Law' },
    { name:'Iris Chen',      email:'iris@example.com',    phone:'9876543218', memberType:'Student',  department:'Biology' },
    { name:'James Wilson',   email:'james@example.com',   phone:'9876543219', memberType:'Student',  department:'Engineering' },
  ];
  const expiry = new Date(); expiry.setFullYear(expiry.getFullYear() + 1);
  const members = await Member.insertMany(
    memberData.map(m => ({ ...m, expiryDate: expiry, addedBy: admin._id }))
  );
  console.log(`👥 ${members.length} Members created`);

  // ── ISSUES (loans) ────────────────────────────────────────────────
  const past = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return d; };
  const future = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d; };

  const issueData = [
    // Active loans (not overdue)
    { book: books[0]._id, member: members[0]._id, issueDate: past(3),  dueDate: future(11), status: 'issued' },
    { book: books[5]._id, member: members[1]._id, issueDate: past(5),  dueDate: future(9),  status: 'issued' },
    { book: books[3]._id, member: members[2]._id, issueDate: past(7),  dueDate: future(7),  status: 'issued' },
    { book: books[7]._id, member: members[4]._id, issueDate: past(2),  dueDate: future(12), status: 'issued' },
    // Overdue loans
    { book: books[12]._id, member: members[3]._id, issueDate: past(20), dueDate: past(6),  status: 'overdue', fine: 12 },
    { book: books[8]._id,  member: members[6]._id, issueDate: past(18), dueDate: past(4),  status: 'overdue', fine: 8  },
    // Returned loans
    { book: books[2]._id,  member: members[5]._id, issueDate: past(20), dueDate: past(6),  returnDate: past(5), status: 'returned', fine: 2  },
    { book: books[1]._id,  member: members[7]._id, issueDate: past(15), dueDate: past(1),  returnDate: new Date(), status: 'returned', fine: 0 },
    { book: books[9]._id,  member: members[8]._id, issueDate: past(12), dueDate: past(2),  returnDate: past(1), status: 'returned', fine: 4  },
    { book: books[4]._id,  member: members[9]._id, issueDate: past(10), dueDate: future(4), returnDate: past(2), status: 'returned', fine: 0 },
  ];
  await Issue.insertMany(issueData.map(i => ({ ...i, issuedBy: librarian._id })));

  // Adjust book availableCopies for active/overdue loans
  for (const i of issueData.filter(i => i.status === 'issued' || i.status === 'overdue')) {
    await Book.findByIdAndUpdate(i.book, { $inc: { availableCopies: -1 } });
  }
  console.log(`📋 ${issueData.length} Issues created`);

  console.log('\n✅ Seed complete!');
  console.log('   admin@library.com     / admin123');
  console.log('   librarian@library.com / lib123\n');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
