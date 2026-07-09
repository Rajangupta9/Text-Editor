import ReactDOM from "react-dom/client";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import './main.css'
import './components/Prosemirror/styling/main.css'

import Editor from "./components/Prosemirror";
import Graphs from "./components/Graphs";
// import DraggableList from "./components/DraggableList";
import Example from "./components/Sortable";

const inkoraTheme = createTheme({
    palette: {
        primary: { main: '#6D28D9' },
        secondary: { main: '#0D9488' },
        text: { primary: '#211F2E', secondary: '#6E6A80' },
        background: { default: '#F8F7FB', paper: '#FFFFFF' },
    },
    shape: { borderRadius: 10 },
    typography: {
        fontFamily: '"Inter", ui-sans-serif, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
});

const root = document.getElementById("root");

const rows = [
    { 'first_name': 'John', 'last_name': 'Doe', email: 'johndoe@example.com', age: '30', group: 'developer' },
    { 'first_name': 'Jane', 'last_name': 'Smith', email: 'janesmith@example.com', age: '25', group: 'designer' },
    { 'first_name': 'Bob', 'last_name': 'Johnson', email: 'bob@example.com', age: '40', group: 'qa' },
    { 'first_name': 'Alice', 'last_name': 'Williams', email: 'alice@example.com', age: '29', group: 'developer' },
    { 'first_name': 'Charlie', 'last_name': 'Brown', email: 'charlie@example.com', age: '35', group: 'manager' },
    { 'first_name': 'Eve', 'last_name': 'Davis', email: 'eve@example.com', age: '31', group: 'designer' },
    { 'first_name': 'Frank', 'last_name': 'Miller', email: 'frank@example.com', age: '42', group: 'qa' },
    { 'first_name': 'Grace', 'last_name': 'Wilson', email: 'grace@example.com', age: '27', group: 'developer' },
    { 'first_name': 'Henry', 'last_name': 'Moore', email: 'henry@example.com', age: '38', group: 'designer' },
    { 'first_name': 'Ivy', 'last_name': 'Taylor', email: 'ivy@example.com', age: '33', group: 'manager' },
    { 'first_name': 'Jack', 'last_name': 'Anderson', email: 'jack@example.com', age: '36', group: 'qa' },
    { 'first_name': 'Karen', 'last_name': 'Thomas', email: 'karen@example.com', age: '26', group: 'developer' },
    { 'first_name': 'Leo', 'last_name': 'Jackson', email: 'leo@example.com', age: '39', group: 'designer' },
    { 'first_name': 'Mia', 'last_name': 'White', email: 'mia@example.com', age: '32', group: 'qa' },
    { 'first_name': 'Nathan', 'last_name': 'Harris', email: 'nathan@example.com', age: '28', group: 'manager' },
    { 'first_name': 'Olivia', 'last_name': 'Martin', email: 'olivia@example.com', age: '34', group: 'developer' },
    { 'first_name': 'Paul', 'last_name': 'Thompson', email: 'paul@example.com', age: '41', group: 'designer' },
    { 'first_name': 'Quinn', 'last_name': 'Garcia', email: 'quinn@example.com', age: '30', group: 'qa' },
    { 'first_name': 'Rachel', 'last_name': 'Martinez', email: 'rachel@example.com', age: '37', group: 'manager' },
    { 'first_name': 'Steve', 'last_name': 'Robinson', email: 'steve@example.com', age: '29', group: 'developer' },
    { 'first_name': 'Tina', 'last_name': 'Clark', email: 'tina@example.com', age: '26', group: 'designer' },
    { 'first_name': 'Umar', 'last_name': 'Rodriguez', email: 'umar@example.com', age: '43', group: 'qa' },
    { 'first_name': 'Vera', 'last_name': 'Lewis', email: 'vera@example.com', age: '31', group: 'manager' },
    { 'first_name': 'Will', 'last_name': 'Lee', email: 'will@example.com', age: '33', group: 'developer' },
    { 'first_name': 'Xena', 'last_name': 'Walker', email: 'xena@example.com', age: '27', group: 'designer' },
    { 'first_name': 'Yusuf', 'last_name': 'Hall', email: 'yusuf@example.com', age: '36', group: 'qa' },
    { 'first_name': 'Zara', 'last_name': 'Allen', email: 'zara@example.com', age: '35', group: 'manager' },
    { 'first_name': 'Amy', 'last_name': 'Young', email: 'amy@example.com', age: '30', group: 'developer' },
    { 'first_name': 'Brian', 'last_name': 'King', email: 'brian@example.com', age: '40', group: 'designer' },
    { 'first_name': 'Cathy', 'last_name': 'Wright', email: 'cathy@example.com', age: '28', group: 'qa' }
];

ReactDOM.createRoot(root).render(
    <ThemeProvider theme={inkoraTheme}>
        <Editor />
        {/* <Graphs /> */}
        {/* <DraggableList /> */}
    </ThemeProvider>
);
