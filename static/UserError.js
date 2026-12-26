class UserError {
    static text(code) {
        var message = UserError.MESSAGE[code]
        return message != null ? message : code
    }
}

UserError.USERNAME_INVALID = "USERNAME_INVALID"
UserError.PHONE_INVALID = "PHONE_INVALID"
UserError.EMAIL_INVALID = "EMAIL_INVALID"
UserError.PASSWORD_INVALID = "PASSWORD_INVALID"
UserError.HKID_INVALID = "HKID_INVALID"

UserError.MESSAGE = {
    [UserError.USERNAME_INVALID]: "會員名稱無效",
    [UserError.PHONE_INVALID]: "電話號碼無效",
    [UserError.EMAIL_INVALID]: "電郵地址無效",
    [UserError.PASSWORD_INVALID]: "密碼至少需要6個字元",
    [UserError.HKID_INVALID]: "身份證號碼無效",
}

export default UserError
