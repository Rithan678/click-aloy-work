export const openDrivePicker = (token, apiKey, clientId, callback) => {
    window.gapi.load("picker", () => {
        // Folder view
        const folderView = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
            .setSelectFolderEnabled(true);

        // Images inside folder view
        const docsView = new google.picker.DocsView()
            .setMimeTypes("image/png,image/jpeg,image/jpg")
            .setIncludeFolders(true)
            .setSelectFolderEnabled(true);

        const picker = new google.picker.PickerBuilder()
            .addView(folderView)
            .addView(docsView)
            .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
            .setOAuthToken(token)
            .setDeveloperKey(apiKey)
            .setCallback((data) => {
                if (data.action === google.picker.Action.PICKED) {
                    callback(data.docs);
                }
            })
            .build();

        picker.setVisible(true);
    });
};

// Helper to list all images in a folder
export const listFolderImages = async (folderId, token) => {
    const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+mimeType+contains+'image/'&fields=files(id,name,mimeType)`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    const data = await res.json();
    return data.files;
};