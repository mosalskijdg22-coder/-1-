let computers = [], components = [], employees = [], departments = [];
let currentEditId = null;

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    if (computers.length === 0) loadInitialData();
    setupEventListeners();
    showSection('dashboard');
});

function loadInitialData() {
    departments = [
        { id: 1, name: 'IT отдел', location: 'Кабинет 301' },
        { id: 2, name: 'Бухгалтерия', location: 'Кабинет 201' }
    ];
    
    employees = [
        { id: 1, full_name: 'Иванов Иван Иванович', position: 'Системный администратор', department_id: 1, phone: '+7 (999) 123-45-67' },
        { id: 2, full_name: 'Петрова Мария Сергеевна', position: 'Главный бухгалтер', department_id: 2, phone: '+7 (999) 123-45-68' }
    ];
    
    components = [
        { id: 1, type_id: 1, manufacturer: 'Intel', model: 'Core i7-12700K', serial_number: 'CPU001', status: 'На складе' },
        { id: 2, type_id: 3, manufacturer: 'Kingston', model: '16GB DDR4', serial_number: 'RAM001', status: 'На складе' }
    ];
    
    computers = [
        { id: 1, name: 'Рабочая станция 1', inventory_number: 'COMP001', manufacturer: 'Dell', model: 'OptiPlex 7090', employee_id: 1, status: 'В работе' },
        { id: 2, name: 'Бухгалтерский ПК', inventory_number: 'COMP002', manufacturer: 'HP', model: 'ProDesk 600', employee_id: 2, status: 'В работе' }
    ];
    
    saveToLocalStorage();
}

function saveToLocalStorage() {
    localStorage.setItem('computers', JSON.stringify(computers));
    localStorage.setItem('components', JSON.stringify(components));
    localStorage.setItem('employees', JSON.stringify(employees));
    localStorage.setItem('departments', JSON.stringify(departments));
}

function loadFromLocalStorage() {
    const load = (key) => JSON.parse(localStorage.getItem(key)) || [];
    computers = load('computers');
    components = load('components');
    employees = load('employees');
    departments = load('departments');
}

function setupEventListeners() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function showSection(sectionName) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    const target = document.getElementById(`${sectionName}-section`);
    if (target) {
        target.style.display = 'block';
        updateSection(sectionName);
    }
}

function updateSection(section) {
    switch(section) {
        case 'dashboard': updateDashboard(); break;
        case 'computers': renderComputersTable(); break;
        case 'components': renderComponentsTable(); break;
        case 'employees': renderEmployeesTable(); break;
        case 'departments': renderDepartmentsTable(); break;
    }
}

function updateDashboard() {
    document.getElementById('total-computers').textContent = computers.length;
    document.getElementById('total-components').textContent = components.length;
    document.getElementById('total-employees').textContent = employees.length;
    document.getElementById('total-departments').textContent = departments.length;
    
    updateStatusTable('computerStatusTable', computers, 'status');
    updateStatusTable('componentStatusTable', components, 'status');
}

function updateStatusTable(tableId, items, statusField) {
    const counts = {};
    items.forEach(item => counts[item[statusField]] = (counts[item[statusField]] || 0) + 1);
    
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = '';
    Object.entries(counts).forEach(([status, count]) => {
        tbody.innerHTML += `<tr><td>${getStatusBadge(status)}</td><td>${count}</td></tr>`;
    });
}

function renderComputersTable() {
    const tbody = document.querySelector('#computersTable tbody');
    tbody.innerHTML = computers.map(computer => {
        const employee = employees.find(e => e.id === computer.employee_id);
        return `
            <tr>
                <td>${computer.inventory_number}</td>
                <td>${computer.name || '-'}</td>
                <td>${computer.manufacturer || '-'}</td>
                <td>${computer.model || '-'}</td>
                <td>${employee ? employee.full_name : 'Не назначен'}</td>
                <td>${getStatusBadge(computer.status)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-warning me-1" onclick="editComputer(${computer.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteComputer(${computer.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderComponentsTable() {
    const typeNames = {1:'Процессор',2:'Материнская плата',3:'Оперативная память',4:'Жёсткий диск',5:'SSD',6:'Видеокарта'};
    const tbody = document.querySelector('#componentsTable tbody');
    tbody.innerHTML = components.map(component => `
        <tr>
            <td>${typeNames[component.type_id] || 'Неизвестно'}</td>
            <td>${component.manufacturer}</td>
            <td>${component.model}</td>
            <td>${component.serial_number || '-'}</td>
            <td>${getStatusBadge(component.status)}</td>
            <td>
                <button class="btn btn-sm btn-outline-warning me-1" onclick="editComponent(${component.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteComponent(${component.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderEmployeesTable() {
    const tbody = document.querySelector('#employeesTable tbody');
    tbody.innerHTML = employees.map(employee => {
        const department = departments.find(d => d.id === employee.department_id);
        return `
            <tr>
                <td>${employee.full_name}</td>
                <td>${employee.position || '-'}</td>
                <td>${department ? department.name : '-'}</td>
                <td>${employee.phone || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-outline-warning me-1" onclick="editEmployee(${employee.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteEmployee(${employee.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderDepartmentsTable() {
    const tbody = document.querySelector('#departmentsTable tbody');
    tbody.innerHTML = departments.map(department => {
        const employeeCount = employees.filter(e => e.department_id === department.id).length;
        const computerCount = computers.filter(c => c.department_id === department.id).length;
        return `
            <tr>
                <td>${department.name}</td>
                <td>${department.location || '-'}</td>
                <td>${employeeCount}</td>
                <td>${computerCount}</td>
                <td>
                    <button class="btn btn-sm btn-outline-warning me-1" onclick="editDepartment(${department.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteDepartment(${department.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('');
}

function getStatusBadge(status) {
    const classes = {'В работе':'bg-success','На ремонте':'bg-warning','Списан':'bg-danger','На складе':'bg-info','Установлен':'bg-primary'};
    return `<span class="badge ${classes[status] || 'bg-secondary'}">${status}</span>`;
}

// CRUD операции
function addComputer() {
    const form = document.getElementById('addComputerForm');
    const formData = new FormData(form);
    
    const computer = {
        id: currentEditId || Date.now(),
        inventory_number: formData.get('inventory_number'),
        name: formData.get('name'),
        manufacturer: formData.get('manufacturer'),
        model: formData.get('model'),
        status: formData.get('status')
    };
    
    if (currentEditId) {
        const index = computers.findIndex(c => c.id === currentEditId);
        if (index !== -1) computers[index] = computer;
    } else {
        computers.push(computer);
    }
    
    saveAndClose('addComputerModal');
    showAlert(currentEditId ? 'Компьютер обновлен!' : 'Компьютер добавлен!');
}

function addComponent() {
    const form = document.getElementById('addComponentForm');
    const formData = new FormData(form);
    
    const component = {
        id: currentEditId || Date.now(),
        type_id: parseInt(formData.get('type_id')),
        manufacturer: formData.get('manufacturer'),
        model: formData.get('model'),
        serial_number: formData.get('serial_number'),
        status: formData.get('status')
    };
    
    if (currentEditId) {
        const index = components.findIndex(c => c.id === currentEditId);
        if (index !== -1) components[index] = component;
    } else {
        components.push(component);
    }
    
    saveAndClose('addComponentModal');
    showAlert(currentEditId ? 'Комплектующее обновлено!' : 'Комплектующее добавлено!');
}

function addEmployee() {
    const form = document.getElementById('addEmployeeForm');
    const formData = new FormData(form);
    
    const employee = {
        id: currentEditId || Date.now(),
        full_name: formData.get('full_name'),
        position: formData.get('position'),
        phone: formData.get('phone')
    };
    
    if (currentEditId) {
        const index = employees.findIndex(e => e.id === currentEditId);
        if (index !== -1) employees[index] = employee;
    } else {
        employees.push(employee);
    }
    
    saveAndClose('addEmployeeModal');
    showAlert(currentEditId ? 'Сотрудник обновлен!' : 'Сотрудник добавлен!');
}

function addDepartment() {
    const form = document.getElementById('addDepartmentForm');
    const formData = new FormData(form);
    
    const department = {
        id: currentEditId || Date.now(),
        name: formData.get('name'),
        location: formData.get('location')
    };
    
    if (currentEditId) {
        const index = departments.findIndex(d => d.id === currentEditId);
        if (index !== -1) departments[index] = department;
    } else {
        departments.push(department);
    }
    
    saveAndClose('addDepartmentModal');
    showAlert(currentEditId ? 'Отдел обновлен!' : 'Отдел добавлен!');
}

function saveAndClose(modalId) {
    saveToLocalStorage();
    bootstrap.Modal.getInstance(document.getElementById(modalId)).hide();
    document.getElementById(modalId.replace('Modal','Form')).reset();
    currentEditId = null;
    updateDashboard();
}

// Редактирование
function editComputer(id) {
    const computer = computers.find(c => c.id === id);
    if (!computer) return;
    
    currentEditId = id;
    const form = document.getElementById('addComputerForm');
    Object.keys(computer).forEach(key => {
        if (form.elements[key]) form.elements[key].value = computer[key] || '';
    });
    
    bootstrap.Modal.getInstance(document.getElementById('addComputerModal') || new bootstrap.Modal(document.getElementById('addComputerModal'))).show();
}

function editComponent(id) {
    const component = components.find(c => c.id === id);
    if (!component) return;
    
    currentEditId = id;
    const form = document.getElementById('addComponentForm');
    Object.keys(component).forEach(key => {
        if (form.elements[key]) form.elements[key].value = component[key] || '';
    });
    
    bootstrap.Modal.getInstance(document.getElementById('addComponentModal') || new bootstrap.Modal(document.getElementById('addComponentModal'))).show();
}

function editEmployee(id) {
    const employee = employees.find(e => e.id === id);
    if (!employee) return;
    
    currentEditId = id;
    const form = document.getElementById('addEmployeeForm');
    Object.keys(employee).forEach(key => {
        if (form.elements[key]) form.elements[key].value = employee[key] || '';
    });
    
    bootstrap.Modal.getInstance(document.getElementById('addEmployeeModal') || new bootstrap.Modal(document.getElementById('addEmployeeModal'))).show();
}

function editDepartment(id) {
    const department = departments.find(d => d.id === id);
    if (!department) return;
    
    currentEditId = id;
    const form = document.getElementById('addDepartmentForm');
    Object.keys(department).forEach(key => {
        if (form.elements[key]) form.elements[key].value = department[key] || '';
    });
    
    bootstrap.Modal.getInstance(document.getElementById('addDepartmentModal') || new bootstrap.Modal(document.getElementById('addDepartmentModal'))).show();
}

// Удаление
function deleteComputer(id) {
    if (confirm('Удалить компьютер?')) {
        computers = computers.filter(c => c.id !== id);
        saveToLocalStorage();
        renderComputersTable();
        updateDashboard();
        showAlert('Компьютер удален!');
    }
}

function deleteComponent(id) {
    if (confirm('Удалить комплектующее?')) {
        components = components.filter(c => c.id !== id);
        saveToLocalStorage();
        renderComponentsTable();
        updateDashboard();
        showAlert('Комплектующее удалено!');
    }
}

function deleteEmployee(id) {
    if (confirm('Удалить сотрудника?')) {
        employees = employees.filter(e => e.id !== id);
        saveToLocalStorage();
        renderEmployeesTable();
        updateDashboard();
        showAlert('Сотрудник удален!');
    }
}

function deleteDepartment(id) {
    if (confirm('Удалить отдел?')) {
        departments = departments.filter(d => d.id !== id);
        saveToLocalStorage();
        renderDepartmentsTable();
        updateDashboard();
        showAlert('Отдел удален!');
    }
}

function showAlert(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-success position-fixed';
    alert.style.cssText = 'top: 80px; right: 20px; z-index: 9999;';
    alert.innerHTML = `${message}<button class="btn-close" data-bs-dismiss="alert"></button>`;
    document.body.appendChild(alert);
    
    setTimeout(() => alert.remove(), 3000);
}