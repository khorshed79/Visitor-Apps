import { Employee, Visitor, VisitorStatus, VisitorCategory, CategoryVisitor } from './types';

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: 1, name: 'Md. Karim Islam', department: 'Production', designation: 'Manager', contact: '01711111111', email: 'karim.i@jabedagro.com', isAvailable: true, photo: 'https://i.pravatar.cc/150?u=emp1', shift: 'Day' },
  { id: 2, name: 'Fatima Begum', department: 'HR', designation: 'Sr. Executive', contact: '01822222222', email: 'fatima.b@jabedagro.com', isAvailable: true, photo: 'https://i.pravatar.cc/150?u=emp2', shift: 'Day' },
  { id: 3, name: 'Rahim Chowdhury', department: 'IT', designation: 'Head of IT', contact: '01933333333', email: 'rahim.c@jabedagro.com', isAvailable: false, photo: 'https://i.pravatar.cc/150?u=emp3', shift: 'Day' },
  { id: 4, name: 'Sultana Ahmed', department: 'Accounts', designation: 'Accountant', contact: '01644444444', email: 'sultana.a@jabedagro.com', isAvailable: true, photo: 'https://i.pravatar.cc/150?u=emp4', shift: 'Day' },
  { id: 5, name: 'Jamal Uddin', department: 'Maintenance', designation: 'Engineer', contact: '01555555555', email: 'jamal.u@jabedagro.com', isAvailable: true, photo: 'https://i.pravatar.cc/150?u=emp5', shift: 'Day' },
];

export const INITIAL_VISIT_PURPOSES: string[] = [
  "Meeting",
  "Delivery",
  "Maintenance",
  "Interview",
  "Govt. Official",
  "Other",
];

export const INITIAL_SHIFTS: string[] = [
  "Day",
  "Night",
  "General",
];

const baseCategories = [
    { id: 'cat1', name: 'General' },
    { id: 'cat2', name: 'VIP' },
    { id: 'cat3', name: 'V-VIP' },
    { id: 'cat4', name: 'Doctor' },
    { id: 'cat5', name: 'Engineer' },
    { id: 'cat6', name: 'Government' },
    { id: 'cat7', name: 'Private' },
    { id: 'cat8', name: 'NGO' },
    { id: 'cat9', name: 'BSTI' },
    { id: 'cat10', name: 'Customs' },
    { id: 'cat11', name: 'Environment Dept.' },
    { id: 'cat12', name: 'Food Dept.' },
];

export const INITIAL_CATEGORIES: VisitorCategory[] = baseCategories.map(cat => ({
    ...cat,
    visitors: []
}));

// Helper function to generate random date in the past
const getRandomDate = (start: Date, end: Date): Date => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generateInitialVisitors = (): Visitor[] => {
    const generatedVisitors: Visitor[] = [];
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);

    const firstNames = ['Abul', 'Bilkis', 'David', 'Fatima', 'Emon', 'Gita', 'Harun', 'Ishita', 'Jamal', 'Karima', 'Liton', 'Mina'];
    const lastNames = ['Hossain', 'Akter', 'Chowdhury', 'Begum', 'Khan', 'Sarkar', 'Ahmed', 'Islam', 'Uddin', 'Yasmin', 'Ali', 'Sultana'];
    const companies = ['ABC Corp', 'XYZ Ltd.', 'PQR Solutions', 'MNO Group', 'Dhaka Traders', 'Chattogram Suppliers'];

    let visitorIdCounter = 0;
    let sequentialVisitorId = 1;

    INITIAL_CATEGORIES.forEach(category => {
        if (!category.id) return; 
        for (let i = 0; i < 5; i++) {
            const entryTime = getRandomDate(oneMonthAgo, today);
            const hasExited = Math.random() > 0.3; // 70% chance of having exited
            let exitTime: Date | undefined = undefined;
            if (hasExited) {
                // Stay duration between 30 minutes and 8 hours
                exitTime = new Date(entryTime.getTime() + (Math.random() * 7.5 + 0.5) * 60 * 60 * 1000); 
            }

            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const personToMeet = INITIAL_EMPLOYEES[Math.floor(Math.random() * INITIAL_EMPLOYEES.length)];

            const visitorInternalId = `V${Date.now()}-${visitorIdCounter}`;
            const categoryVisitorId = `cv-init-${visitorInternalId}`;
            const photoUrl = `https://i.pravatar.cc/150?u=visitor${visitorIdCounter}`;
            visitorIdCounter++;

            const newVisitor: Visitor = {
                id: visitorInternalId,
                visitorId: sequentialVisitorId++,
                fullName: `${firstName} ${lastName}`,
                mobileNumber: `01${Math.floor(100000000 + Math.random() * 900000000)}`,
                idNumber: `${Math.floor(1980000000000 + Math.random() * 900000000000)}`,
                companyName: companies[Math.floor(Math.random() * companies.length)],
                personToMeetId: personToMeet.id,
                purpose: INITIAL_VISIT_PURPOSES[Math.floor(Math.random() * INITIAL_VISIT_PURPOSES.length)],
                entryTime: entryTime,
                expectedExitTime: new Date(entryTime.getTime() + 2 * 60 * 60 * 1000),
                exitTime: exitTime,
                status: hasExited ? VisitorStatus.Exited : VisitorStatus.Inside,
                categoryId: category.id,
                departmentContact: personToMeet.contact,
                photo: photoUrl,
                categoryVisitorId: categoryVisitorId,
            };
            generatedVisitors.push(newVisitor);

            const newCategoryVisitor: CategoryVisitor = {
                id: categoryVisitorId,
                name: newVisitor.fullName,
                photo: photoUrl,
                dateAdded: entryTime,
            };
            category.visitors.push(newCategoryVisitor);
        }
    });
    return generatedVisitors;
};


export const INITIAL_VISITORS: Visitor[] = generateInitialVisitors();