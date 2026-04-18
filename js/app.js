const sections = {
  dashboard: document.getElementById('dashboardSection'),
  books: document.getElementById('booksSection'),
  'add-book': document.getElementById('addBookSection'),
  users: document.getElementById('usersSection'),
  'add-user': document.getElementById('addUserSection'),
  issue: document.getElementById('issueSection'),
  return: document.getElementById('returnSection'),
};

const sectionTitle = document.getElementById('sectionTitle');
const navLinks = document.querySelectorAll('.nav-link');
const toast = document.getElementById('toast');
const loaderOverlay = document.getElementById('loaderOverlay');

const totalBooksEl = document.getElementById('totalBooks');
const issuedBooksEl = document.getElementById('issuedBooks');
const availableBooksEl = document.getElementById('availableBooks');

const booksTableBody = document.getElementById('booksTableBody');
const bookCount = document.getElementById('bookCount');
const usersTableBody = document.getElementById('usersTableBody');
const userCount = document.getElementById('userCount');
const returnTableBody = document.getElementById('returnTableBody');

const filterCategory = document.getElementById('filterCategory');
const sortBooks = document.getElementById('sortBooks');
const bookSearch = document.getElementById('bookSearch');
const userSearch = document.getElementById('userSearch');
const globalSearch = document.getElementById('globalSearch');

const issueUser = document.getElementById('issueUser');
const issueBook = document.getElementById('issueBook');
const issueDate = document.getElementById('issueDate');
const returnDate = document.getElementById('returnDate');
const issueForm = document.getElementById('issueForm');
const bookForm = document.getElementById('bookForm');
const resetBookForm = document.getElementById('resetBookForm');
const userForm = document.getElementById('userForm');
const resetUserForm = document.getElementById('resetUserForm');
const quickAddBtn = document.getElementById('quickAddBtn');

const logoutBtn = document.getElementById('logoutBtn');
const modeToggle = document.getElementById('modeToggle');

function simulateLoading(duration = 600) {
  loaderOverlay.classList.remove('hidden');
  setTimeout(() => loaderOverlay.classList.add('hidden'), duration);
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.style.background = type === 'error' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(15, 23, 42, 0.92)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function getDummyData() {
  const storedBooks = JSON.parse(localStorage.getItem('libraryBooks') || 'null');
  const storedUsers = JSON.parse(localStorage.getItem('libraryUsers') || 'null');
  const storedLoans = JSON.parse(localStorage.getItem('libraryLoans') || 'null');

  const defaultBooks = [
    { id: 'b1', title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', isbn: '9780132350884', quantity: 5, issued: 2 },
    { id: 'b2', title: 'Design Patterns', author: 'Erich Gamma', category: 'Software', isbn: '9780201633610', quantity: 3, issued: 1 },
    { id: 'b3', title: 'Atomic Habits', author: 'James Clear', category: 'Self-help', isbn: '9780735211292', quantity: 8, issued: 1 },
    { id: 'b4', title: 'The Hobbit', author: 'J. R. R. Tolkien', category: 'Fiction', isbn: '9780345339683', quantity: 6, issued: 2 },
  ];

  const defaultUsers = [
    { id: 'u101', name: 'Aarav Patel', issuedBooks: ['b1'] },
    { id: 'u102', name: 'Maya Singh', issuedBooks: ['b4'] },
    { id: 'u103', name: 'Rhea Chopra', issuedBooks: [] },
    { id: 'u104', name: 'Arjun Mehta', issuedBooks: ['b2'] },
  ];

  const defaultLoans = [
    { id: 'l1', userId: 'u101', bookId: 'b1', issueDate: '2026-04-01', returnDate: '2026-04-15' },
    { id: 'l2', userId: 'u104', bookId: 'b2', issueDate: '2026-04-03', returnDate: '2026-04-20' },
    { id: 'l3', userId: 'u102', bookId: 'b4', issueDate: '2026-04-04', returnDate: '2026-04-18' },
  ];

  if (!storedBooks) localStorage.setItem('libraryBooks', JSON.stringify(defaultBooks));
  if (!storedUsers) localStorage.setItem('libraryUsers', JSON.stringify(defaultUsers));
  if (!storedLoans) localStorage.setItem('libraryLoans', JSON.stringify(defaultLoans));

  return {
    books: storedBooks || defaultBooks,
    users: storedUsers || defaultUsers,
    loans: storedLoans || defaultLoans,
  };
}

function persistData(books, users, loans) {
  localStorage.setItem('libraryBooks', JSON.stringify(books));
  localStorage.setItem('libraryUsers', JSON.stringify(users));
  localStorage.setItem('libraryLoans', JSON.stringify(loans));
}

function getData() {
  return {
    books: JSON.parse(localStorage.getItem('libraryBooks') || '[]'),
    users: JSON.parse(localStorage.getItem('libraryUsers') || '[]'),
    loans: JSON.parse(localStorage.getItem('libraryLoans') || '[]'),
  };
}

function numberOfIssued(books) {
  return books.reduce((sum, item) => sum + (item.issued || 0), 0);
}

function renderStats() {
  const { books } = getData();
  const totalBooks = books.reduce((sum, book) => sum + book.quantity, 0);
  const issuedBooks = numberOfIssued(books);
  const availableBooks = totalBooks - issuedBooks;
  totalBooksEl.textContent = totalBooks;
  issuedBooksEl.textContent = issuedBooks;
  availableBooksEl.textContent = availableBooks;
}

function renderBookOptions() {
  const { books } = getData();
  issueBook.innerHTML = '<option value="" disabled selected>Select a book</option>';
  const categories = new Set(['All']);
  books.forEach(book => {
    categories.add(book.category);
    if (book.quantity - (book.issued || 0) > 0) {
      const option = document.createElement('option');
      option.value = book.id;
      option.textContent = `${book.title} — ${book.author}`;
      issueBook.appendChild(option);
    }
  });

  filterCategory.innerHTML = '<option value="all">All</option>' + [...categories].filter(c => c !== 'All').map(c => `<option value="${c}">${c}</option>`).join('');
}

function renderUserOptions() {
  const { users } = getData();
  issueUser.innerHTML = '<option value="" disabled selected>Select a user</option>';
  users.forEach(user => {
    const option = document.createElement('option');
    option.value = user.id;
    option.textContent = `${user.name} (${user.id})`;
    issueUser.appendChild(option);
  });
}

function isUserIdUnique(id) {
  return !getData().users.some(user => user.id.toLowerCase() === id.toLowerCase());
}

function createAvailabilityLabel(book) {
  const available = book.quantity - (book.issued || 0);
  return available > 0 ? `<span class="tag">Available</span>` : `<span class="tag" style="background:#fee2e2;color:#b91c1c;">Out of stock</span>`;
}

function renderBooks() {
  const { books } = getData();
  const query = bookSearch.value.toLowerCase();
  const category = filterCategory.value;
  const sort = sortBooks.value;

  let filteredBooks = books.filter(book => {
    const matchesQuery = [book.title, book.author, book.category, book.isbn].some(field => field.toLowerCase().includes(query));
    const matchesCategory = category === 'all' || book.category === category;
    return matchesQuery && matchesCategory;
  });

  filteredBooks.sort((a, b) => {
    if (sort === 'availability') {
      const aAvail = a.quantity - (a.issued || 0);
      const bAvail = b.quantity - (b.issued || 0);
      return bAvail - aAvail;
    }
    return a[sort].localeCompare(b[sort]);
  });

  booksTableBody.innerHTML = filteredBooks.map(book => `
    <tr>
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.category}</td>
      <td>${createAvailabilityLabel(book)}</td>
    </tr>
  `).join('');

  bookCount.textContent = `${filteredBooks.length} book(s) found`;
}

function renderUsers() {
  const { users, books } = getData();
  const query = userSearch.value.toLowerCase();

  const filteredUsers = users.filter(user => {
    return user.name.toLowerCase().includes(query) || user.id.toLowerCase().includes(query);
  });

  usersTableBody.innerHTML = filteredUsers.map(user => {
    const issuedList = user.issuedBooks.map(bookId => books.find(book => book.id === bookId)?.title || 'Unknown');
    return `
      <tr>
        <td>${user.name}</td>
        <td>${user.id}</td>
        <td>${issuedList.length ? issuedList.join(', ') : 'No books'}</td>
        <td><button class="btn btn-secondary" onclick="showUserDetails('${user.id}')">View</button></td>
      </tr>
    `;
  }).join('');

  userCount.textContent = `${filteredUsers.length} user(s)`;
}

function renderReturns() {
  const { loans, users, books } = getData();
  returnTableBody.innerHTML = loans.map(loan => {
    const user = users.find(u => u.id === loan.userId);
    const book = books.find(b => b.id === loan.bookId);
    return `
      <tr>
        <td>${book?.title || 'Unknown'}</td>
        <td>${user?.name || 'Unknown'}</td>
        <td>${loan.returnDate}</td>
        <td><button class="btn btn-primary" onclick="completeReturn('${loan.id}')">Return</button></td>
      </tr>
    `;
  }).join('');
}

window.showUserDetails = function (userId) {
  const { users, books } = getData();
  const user = users.find(item => item.id === userId);
  if (!user) return;
  const issued = user.issuedBooks.map(bookId => books.find(book => book.id === bookId)?.title || 'Unknown').join(', ') || 'No books issued';
  alert(`${user.name} (${user.id})\n\nIssued book(s): ${issued}`);
};

window.completeReturn = function (loanId) {
  const data = getData();
  const loan = data.loans.find(item => item.id === loanId);
  if (!loan) return;
  data.loans = data.loans.filter(item => item.id !== loanId);
  const user = data.users.find(item => item.id === loan.userId);
  const book = data.books.find(item => item.id === loan.bookId);
  if (user) {
    user.issuedBooks = user.issuedBooks.filter(id => id !== loan.bookId);
  }
  if (book) {
    book.issued = Math.max(0, (book.issued || 0) - 1);
  }
  persistData(data.books, data.users, data.loans);
  renderAll();
  showToast('Book returned successfully');
};

function renderAll() {
  renderStats();
  renderBookOptions();
  renderUserOptions();
  renderBooks();
  renderUsers();
  renderReturns();
}

function switchSection(sectionKey) {
  Object.values(sections).forEach(section => section.classList.add('hidden'));
  sections[sectionKey].classList.remove('hidden');
  sectionTitle.textContent = navLinks.find(link => link.dataset.section === sectionKey)?.textContent.trim() || 'Dashboard';
  navLinks.forEach(link => link.classList.toggle('active', link.dataset.section === sectionKey));
  if (sectionKey === 'books') renderBooks();
  if (sectionKey === 'users' || sectionKey === 'add-user') renderUsers();
  if (sectionKey === 'return') renderReturns();
}

navLinks.forEach(link => {
  link.addEventListener('click', () => switchSection(link.dataset.section));
});

filterCategory.addEventListener('change', renderBooks);
sortBooks.addEventListener('change', renderBooks);
bookSearch.addEventListener('input', renderBooks);
userSearch.addEventListener('input', renderUsers);
globalSearch.addEventListener('input', () => {
  const value = globalSearch.value.toLowerCase();
  [].forEach.call(document.querySelectorAll('tbody tr'), row => {
    row.style.display = row.textContent.toLowerCase().includes(value) ? '' : 'none';
  });
});

bookForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();
  const isbn = document.getElementById('bookISBN').value.trim();
  const category = document.getElementById('bookCategory').value.trim();
  const quantity = Number(document.getElementById('bookQuantity').value);

  if (!title || !author || !isbn || !category || quantity < 1) {
    showToast('Please complete all fields with valid values.', 'error');
    return;
  }

  const data = getData();
  const id = `b${Date.now()}`;
  data.books.push({ id, title, author, category, isbn, quantity, issued: 0 });
  persistData(data.books, data.users, data.loans);
  renderAll();
  bookForm.reset();
  showToast('Book added successfully');
});

userForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('userName').value.trim();
  const id = document.getElementById('userId').value.trim();

  if (!name || !id) {
    showToast('Please fill in both user name and ID.', 'error');
    return;
  }

  if (!isUserIdUnique(id)) {
    showToast('That user ID already exists. Use a different ID.', 'error');
    return;
  }

  const data = getData();
  data.users.push({ id, name, issuedBooks: [] });
  persistData(data.books, data.users, data.loans);
  renderAll();
  userForm.reset();
  showToast('User added successfully');
});

resetBookForm.addEventListener('click', () => {
  bookForm.reset();
});

resetUserForm.addEventListener('click', () => {
  userForm.reset();
});

issueForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const userId = issueUser.value;
  const bookId = issueBook.value;
  const issue = issueDate.value;
  const ret = returnDate.value;

  if (!userId || !bookId || !issue || !ret) {
    showToast('Please choose a user, book and schedule dates.', 'error');
    return;
  }

  const data = getData();
  const user = data.users.find(item => item.id === userId);
  const book = data.books.find(item => item.id === bookId);
  if (!user || !book) {
    showToast('Selected user or book is invalid.', 'error');
    return;
  }

  const available = book.quantity - (book.issued || 0);
  if (available < 1) {
    showToast('Selected book is currently unavailable.', 'error');
    return;
  }

  book.issued = (book.issued || 0) + 1;
  user.issuedBooks.push(bookId);
  const loanId = `l${Date.now()}`;
  data.loans.push({ id: loanId, userId, bookId, issueDate: issue, returnDate: ret });
  persistData(data.books, data.users, data.loans);
  renderAll();
  issueForm.reset();
  showToast('Book issued successfully');
});

quickAddBtn.addEventListener('click', () => {
  switchSection('add-book');
});

logoutBtn.addEventListener('click', () => {
  window.location.href = 'index.html';
});

modeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  modeToggle.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i> Light Mode' : '<i class="fa-solid fa-moon"></i> Dark Mode';
});

function initDateFields() {
  const today = new Date().toISOString().split('T')[0];
  issueDate.value = today;
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  returnDate.value = nextWeek;
}

function initializeApp() {
  getDummyData();
  simulateLoading();
  renderAll();
  initDateFields();
}

initializeApp();
