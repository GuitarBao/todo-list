// ============= 1. 获取DOM元素（页面上要操作的标签） =============
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clear-btn');

// ============= 2. 初始化数据（全局变量） =============
// 待办数组：存储所有待办数据，localStorage有数据就取，没有就为空数组
let todoArr = JSON.parse(localStorage.getItem('todoList')) || [];
// 当前筛选类型：默认全部
let currentFilter = 'all';

// ============= 3. 核心方法：渲染待办列表（数据驱动页面） =============
// 作用：根据todoArr和当前筛选类型，动态生成页面上的待办列表
function renderTodo() {
  // 1. 先清空列表，避免重复渲染
  todoList.innerHTML = '';
  // 2. 筛选数据：根据currentFilter过滤出要显示的待办
  let filterArr = [];
  switch (currentFilter) {
    case 'all':
      filterArr = [...todoArr]; // 全部：复制原数组
      break;
    case 'undone':
      filterArr = todoArr.filter(item => !item.isDone); // 未完成：isDone为false
      break;
    case 'done':
      filterArr = todoArr.filter(item => item.isDone); // 已完成：isDone为true
      break;
  }
  // 3. 遍历筛选后的数组，生成每一个待办项
  filterArr.forEach(item => {
    const li = document.createElement('li');
    // 根据isDone添加对应的类名，实现完成样式
    li.className = `todo-item ${item.isDone ? 'done' : ''}`;
    // 给li设置data-id，方便后续找到对应的待办项
    li.dataset.id = item.id;
    // 拼接待办项的HTML结构（复选框+内容+删除按钮）
    li.innerHTML = `
      <input type="checkbox" class="todo-check" ${item.isDone ? 'checked' : ''}>
      <span class="todo-content">${item.content}</span>
      <button class="del-btn"><i class="fas fa-trash"></i></button>
    `;
    // 把生成的li添加到列表中
    todoList.appendChild(li);
  });
  // 4. 同步数据到localStorage（持久化）
  saveToLocal();
}

// ============= 4. 工具方法：保存数据到localStorage =============
// 作用：把todoArr转成JSON字符串，存到localStorage
function saveToLocal() {
  localStorage.setItem('todoList', JSON.stringify(todoArr));
}

// ============= 5. 工具方法：生成唯一id（避免待办项重复） =============
// 简单实现：时间戳+随机数，保证每次添加的待办id唯一
function getUniqueId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ============= 6. 实现各种交互功能 =============
// 6.1 添加待办事项（点击添加按钮 + 按回车）
function addTodo() {
  // 获取输入框内容，去除首尾空格
  const content = todoInput.value.trim();
  // 空内容不添加，给出提示
  if (!content) {
    alert('请输入待办事项内容！');
    return;
  }
  // 构造新的待办对象
  const newTodo = {
    id: getUniqueId(), // 唯一id
    content: content,  // 待办内容
    isDone: false      // 是否完成，默认未完成
  };
  // 把新待办添加到数组
  todoArr.push(newTodo);
  // 渲染页面
  renderTodo();
  // 清空输入框，聚焦输入框（友好交互）
  todoInput.value = '';
  todoInput.focus();
}

// 6.2 标记待办完成/未完成（点击复选框）
function toggleTodoDone(e) {
  // 只处理复选框的点击事件（事件委托）
  if (e.target.className === 'todo-check') {
    // 获取当前待办项的id
    const id = Number(e.target.closest('.todo-item').dataset.id);
    // 找到数组中对应的待办项，修改isDone状态
    todoArr.forEach(item => {
      if (item.id === id) {
        item.isDone = !item.isDone; // 取反：完成→未完成，未完成→完成
      }
    });
    // 渲染页面
    renderTodo();
  }
}

// 6.3 删除单条待办（点击删除按钮）
function delTodo(e) {
  // 只处理删除按钮的点击事件（事件委托）
  if (e.target.closest('.del-btn')) {
    // 获取当前待办项的id
    const id = Number(e.target.closest('.todo-item').dataset.id);
    // 确认是否删除（友好交互）
    if (confirm('确定要删除这条待办吗？')) {
      // 过滤掉要删除的待办项，更新数组
      todoArr = todoArr.filter(item => item.id !== id);
      // 渲染页面
      renderTodo();
    }
  }
}

// 6.4 筛选待办事项（点击筛选按钮）
function filterTodo(e) {
  // 只处理筛选按钮的点击
  if (e.target.className.includes('filter-btn')) {
    // 移除所有筛选按钮的active类
    filterBtns.forEach(btn => btn.classList.remove('active'));
    // 给当前点击的按钮添加active类
    e.target.classList.add('active');
    // 更新当前筛选类型
    currentFilter = e.target.dataset.type;
    // 渲染页面
    renderTodo();
  }
}

// 6.5 清空所有待办（点击清空按钮）
function clearAllTodo() {
  // 数组为空时，给出提示
  if (todoArr.length === 0) {
    alert('暂无待办事项可清空！');
    return;
  }
  // 确认是否清空
  if (confirm('确定要清空所有待办吗？此操作不可恢复！')) {
    // 清空数组
    todoArr = [];
    // 渲染页面
    renderTodo();
  }
}

// ============= 7. 绑定事件监听 =============
// 页面加载完成后，先渲染一次列表
window.addEventListener('load', renderTodo);
// 添加待办：点击按钮
addBtn.addEventListener('click', addTodo);
// 添加待办：按回车
todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTodo();
});
// 标记完成/删除待办：给列表绑定点击事件（事件委托，处理子元素）
todoList.addEventListener('click', (e) => {
  toggleTodoDone(e);
  delTodo(e);
});
// 筛选待办：给筛选栏绑定点击事件（事件委托）
document.querySelector('.todo-filter').addEventListener('click', filterTodo);
// 清空所有待办：点击清空按钮
clearBtn.addEventListener('click', clearAllTodo);