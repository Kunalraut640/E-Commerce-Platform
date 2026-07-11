# TODO: Fix Profile Picture Upload Error

## Issues Identified
- 500 Internal Server Error occurs specifically when uploading a file for updateProfile
- Error likely in file handling, Cloudinary upload, or database update

## Possible Reasons and Fixes
1. **File Upload Handling**: Ensure req.files.avatar is handled correctly (could be array or object)
2. **Cloudinary Upload Failure**: Add error handling for Cloudinary upload
3. **Temp File Issues**: Verify temp file path exists and is accessible
4. **Database Update**: Ensure avatar JSONB field is updated correctly
5. **Error Logging**: Add console logs to debug where the error occurs

## Tasks
- [x] Add console logging in updateProfile to debug file upload
- [x] Handle req.files.avatar as potential array
- [x] Add try-catch around Cloudinary upload
- [x] Verify temp file directory permissions
- [ ] Test with a small image file
- [x] Check Cloudinary credentials in config.env
