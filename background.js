// Listen for addon installation and startup
browser.runtime.onInstalled.addListener(() => { createContactFolders(); });
browser.runtime.onStartup.addListener(() => { createContactFolders(); });

async function createContactFolders() {
 try {
 // Get all address books
 const addressBooks = await browser.addressBooks.list();
 console.log("Address books found:", addressBooks);

 // Find the Personal Address Book
 let personalBook = addressBooks.find(ab => ab.name === "Personal Address Book");
 if (!personalBook) {
 console.warn("Personal Address Book not found, using first address book");
 personalBook = addressBooks[0];
 }
 if (!personalBook) {
 console.error("No address books available");
 return;
 }
 console.log("Using address book:", personalBook.name);

 // Get all contacts from the Personal Address Book
 const contacts = await browser.contacts.list(personalBook.id);
 console.log("Contacts found:", contacts.length);

 // Get all mail accounts
 const accounts = await browser.accounts.list();
 if (accounts.length === 0) {
 console.error("No mail accounts available");
 return;
 }
 const account = accounts[0];
 console.log("Using account:", account.name);

 // Get the root folder for the account
 const rootFolder = account.folders[0];
 console.log("Using root folder:", rootFolder.name);

 // Create virtual folders for each contact
 for (const contact of contacts) {
 // Only create folders for contacts with email addresses
 if (!contact.properties.PrimaryEmail) {
 console.log(`Skipping contact ${contact.properties.DisplayName} - no email`);
 continue;
 }
 const folderName = `Contact: ${contact.properties.DisplayName}`;
 const email = contact.properties.PrimaryEmail;
 try {
 // Create virtual folder with search for this contact's email
 await browser.mailFolders.createVirtual(account.id, { name: folderName, search: { conditions: [{ attrib: "from", op: "contains", value: email }], operator: "all" }, parentId: rootFolder.id });
 console.log(`Created virtual folder for ${contact.properties.DisplayName}`);
 } catch (error) {
 console.error(`Failed to create folder for ${contact.properties.DisplayName}:`, error);
 }
 }
 console.log("Folder creation completed");
 } catch (error) {
 console.error("Error in createContactFolders:", error);
 }