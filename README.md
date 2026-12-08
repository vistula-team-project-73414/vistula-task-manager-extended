Vistula Task Manager Extended

Student ID: 73414

Application URL:
https://vistula-team-project-73414.github.io/vistula-task-manager-extended/

Database Structure

categories
- id
- name

tasks
- id
- title
- description
- completed
- category_id

Relationship

One category can have many tasks.
Each task belongs to one category.

Example REST Requests

GET /categories?select=*

POST /categories

GET /tasks?select=*,categories(name)

GET /tasks?category_id=eq.1

GET /tasks?completed=eq.false

PATCH /tasks?id=eq.1
