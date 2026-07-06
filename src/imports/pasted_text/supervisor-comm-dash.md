Update the existing Supervisor Communication Dashboard. Do NOT redesign it from scratch. Keep the same layout, colors and enterprise styling. Only fix and improve the existing UI and functionality.

==========================================
1. EXISTING TEAMS
==========================================

The Existing Teams section should not be empty.

Populate it with sample teams.

Example:

• Collection Team A
• North Region
• Recovery Team
• South Region
• Premium Collections
• Digital Recovery Team

Allow multiple teams to be selected.

Display selected teams as removable chips.

Below the dropdown add:

➕ Create New Team

Clicking it should open a compact modal.

Fields:

• Team Name
• Team Description (Optional)
• Search Members
• Available Members
• Selected Members

Allow selecting multiple members and moving them into Selected Members.

Buttons:

Cancel

Save Team

After clicking Save Team:

• Close the modal.
• Automatically add the new team to Existing Teams.
• Automatically select the new team.
• Immediately update the Summary panel.

==========================================
2. INDIVIDUAL USERS
==========================================

Display searchable sample users.

Example:

Rahul Sharma

Ananya Singh

Priya Verma

Amit Kumar

Neha Gupta

Allow multiple selection.

Selected users appear as removable chips.

Summary updates automatically.

==========================================
3. ORGANIZATIONAL UNITS
==========================================

Replace the current dropdown with an expandable hierarchy.

Example:

☐ Unit 1 – Vice Presidents (5)

▼

☑ Rahul Sharma

☑ Priya Verma

☐ Amit Kumar

☐ Unit 2 – Regional Managers (12)

☐ Unit 3 – Branch Managers (18)

☐ Unit 4 – Team Leads (30)

☐ Unit 5 – Collection Agents (80)

Selecting the Unit checkbox automatically selects every member inside that Unit.

Users can expand the Unit and deselect individual members.

Selected Units appear as chips.

Summary updates immediately.

==========================================
4. SUGGESTED MESSAGES
==========================================

Clicking a Suggested Message should populate the message editor.

Clicking "+ Save Current Message" should save the current message as a reusable template.

==========================================
5. MESSAGE EDITOR
==========================================

Restore the Insert Variable feature.

Toolbar should contain:

• Bold
• Italic
• Underline
• Bullet List
• Numbered List
• Hyperlink
• Alignment
• Emoji
• Attachment
• Insert Variable
• Priority Toggle
• Acknowledgement Toggle

Clicking Insert Variable opens a popup.

Available variables:

Customer_Name

Outstanding_Amount

Due_Date

Branch

Collection_Agent

Supervisor_Name

Loan_Number

PTP_Date

Collection_Status

Selecting a variable inserts it at the current cursor position.

Example:

Hello {Customer_Name}

Variables appear as blue chips inside the editor.

==========================================
6. PERSONALIZE
==========================================

Completely fix the Personalize functionality.

The modal must automatically detect every variable used inside the message.

Every variable becomes a spreadsheet column.

Example:

Customer_Name

Outstanding_Amount

Due_Date

Branch

Collection_Agent

Loan_Number

PTP_Date

Adding a new variable immediately creates another spreadsheet column.

Removing a variable immediately removes that column.

Display five editable rows with sample data.

Buttons:

Generate Excel Template

Upload Filled Template

+ Add Row

The generated Excel template must always match the latest detected variables.

Each row represents one recipient.

Only the table should scroll.

==========================================
7. PREVIEW MESSAGE
==========================================

Fix the Preview functionality.

Preview opens in a modal.

Tabs:

Email

In-App Notification

SMS

Top section:

Recipient selector

Search Recipient

Previous

Next

Showing X of Y Messages

Switching recipients immediately updates the preview using the values entered in the Personalize table.

Email preview should look like a real email.

Notification preview should resemble an application notification.

SMS preview should resemble a mobile message.

==========================================
8. SUMMARY PANEL
==========================================

Make the Summary completely dynamic.

Display:

Recipients

Teams Selected

Individual Users

Organizational Units

Communication Channels

Priority

Acknowledgement

Display selected Teams, Users, Units and Channels as chips.

Also add a new section:

Recipients Preview

Example:

Rahul Sharma

Ananya Singh

Priya Verma

+39 More

Every selection on the page should immediately update the Summary.

==========================================
9. VALIDATION
==========================================

Before sending:

Require at least one communication channel.

Require at least one recipient.

Require a message.

Display inline validation errors if any field is missing.

==========================================
10. REDUCE SCROLLING
==========================================

Reduce the page height.

Keep the complete workflow within approximately two desktop screens.

Reduce unnecessary spacing.

Keep Suggested Messages in one horizontal row.

Reduce the message editor height to approximately 220px.

Keep the Summary panel sticky.

Keep Preview and Personalize inside modal popups.

Keep the Send button sticky at the bottom.

Do not change the overall styling.

Maintain the existing enterprise SaaS appearance while making the prototype fully interactive and functionally complete.