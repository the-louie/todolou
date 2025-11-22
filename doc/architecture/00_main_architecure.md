# ToDoLo is a smarter TODO app

## Document notes

This document describes features for the MVP, and also future features. It's important to keep those separated
when implementing the MVP. The reason for the future features in this documentation is to have them in the
back of the head when implementing MVP features and make sure that the future features are easy to implement and
not blocked by design desisions in this early implementation.

## Main feature

This is mostly a standard TODO app with all standard features of a todo app. You can create items with titles,
text-content, assigned users, deadlines, priority, tag etc.
It is web-based with support for multiple users, teams and organizations and everything needed for team and
organization management. This to accomodate for neurivergent users who needs to be able to focus on what to do
and hide what currently is impossible (or not recomended) to implement. The app should be modern design, options
for light and dark mode and other modern webapp features people expect.
Each user should be able to have multiple project, project should be possible to archive so they are not shown
from the main view.

## USP - The important bit!

The uniqe feature of TodoLou is the core inclusion of dependency graph. Each todo item is either
the root element or has one or more parents. In the frontend the main "work-view" only shows the
todo-items which has no unfinished dependencies.
The priority of a single ticket can be either the simple priority assigned, or a weighted priority that takes the
priority of it's parents into account. This would make children to high-prio tickets have higher prio. This should
hopefully also enable some sort of automatic global priority order, where tickets with MANY parents between themself
and the root get higher priority and also are more likley to be done first.

It should be possible to show the relations in different ways, some ideas (more might come, suggestions welcome) are:

- tree structure, showing all tickets with lines connecting representing the dependenies
- roadmap structure, from one selected ticket show all the children, and all parents directly between the current ticket and the root
- priority view, top 5 tickets
- kanban view, where the order of the cards in each stack is the priority

Again, this can't be stressed enough, the dependency tree is the main feature of Todolo

## Updates after LLM review

### circular dependencies

The user can only assign a parent to a ticket that has a direct connection to root, to avoid circular dependencies.

### Fastforward

When a task with unfinished children are marked as complete the user should have to answer why thee parent was completed before the children, possible options:

- Abort
- All the children are done (mark each child as done)
- All the children are obsolete (mark each child as not-do)
- Update per children
  - For each non-finished child allow the user to select from the three above options. if abort is selected all actions should be reverted.

### Deleting parents

Show a warning that this also would affect N children and allow the user to delete the children or reassign the children to another ticket as parent

### Weighted priority

It should be a median of all the ancestors times a constant times the number of parents. so at icket with high-prio parents should get increas in prio, a ticket with many parents should also get an increas in prio

### managing dependencies

dependencies are mainly set when creating tickets, the edges should be editable in a treeview

### view all tasks

This should be a possible view, in a list, in kanban or in a tree-view

### Bulk dependency operations

TBD

### large dependency graphs

Use of caching and posibility to create subprojects in the future should solve it

### encryption in the MVP

start with no encryption but make sure that it won't be too big task to add it in next versions

### store dependency relationships

I don't know, i need the LLM to research and come up with 3 good options and state the pro's and cons'

### archived tasks effect on dependencies

tasks with unfinished dependencies should not be archived, only projects can be archived. tasks
can not be moved between projects in MVP but in the future the solution is probably that all children get moved also

### enhanced visulisations that should be included in future versions

- critical path view showing the longest dependency chain to completion
- timeline and gantt should be part of future versions
- what-if mode should be part of future versions

### smart features

- auto-suggestions should be part of future versions
- time estimations should be part of future versions
- deadline inheritance should be part of MVP
- Priority inheritance with customizable weighting should be part of MVP

### Quality of life

- Quick-add syntax for creating tasks with dependencies (e.g., "Task A > Task B" to make B depend on A) should be part of future versions
- Drag-and-drop dependency creation in tree views should be part of MVP
- Keyboard shortcuts for common dependency operations should be part of future versions

### Gamefication should all be part of future versions

- Achievement system for maintaining dependency chains
- Streaks for completing dependency chains
- Progress visualization showing how much of the "dependency web" is complete

### MVP recomendations

1.  MVP must include feature of up to 16 ancestry depth
2.  Encryption should be defered but easily implemented in future versions
3.  MVP visualizations should be Focus Mode, Tree Mode and Kanban
4.  No wizard

## Authentication

The authentication in MVP will be email and password with future additions of MFA (authenticator apps). So there is
a need for a working email system, use reSend api for sending emails.

## Encryption

All data stored in disk should be encrypted. All data in the database should be encrypted with a per-project symetric
key (PROJECTKEY) that is automatically and randomly generated. This key is is used to deencrypt all project information. The key
itself also needs to be encrypted. Each user with access to have their own instance of the PROJECTKEY encrypted with their
personal assymetric PUBLIC-KEY. when opening a project the encrypted data should be sent to the frontend and all decryption
must be done in the webclient at the user. The PRIVATE-KEY for a user is itself encrypted with a symetric key derived from
the users username, password and a static (per user) salt stored in the database.
When a new user are invited to a project the invitor encrypts the PROJECTKEY with the invited users PUBLIC-KEY and include it
into the invitation to enable that the invited user can decrypt the content.

## Technology

All code is Typescript, the backend NodeJS based and the frontend ReactJS making use of the latest features in the
latest react version. The main communication is via Rest-api, but there is a websocket connection that can signal
that the frontend needs to reload data via the rest-api. The MVP is intended to run in docker with one frontend, one
backend and one database docker. there should be a finished and configured docker-compose.yml and a .env-exmaple with
all neccesary settings and recomended values.

In the future features like distributed backends will be added in the future, with the goal of running it in kubernetes.
