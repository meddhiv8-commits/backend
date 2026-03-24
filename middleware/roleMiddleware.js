const admin = (req, res, next) => {
    if (req.user && req.user.role === 'Admin') {
        next();
    } else {
        res.status(403);
        next(new Error('Not authorized as an Admin'));
    }
};

const vip = (req, res, next) => {
    if (req.user && (req.user.tier === 'VIP' || req.user.role === 'Admin')) {
        next();
    } else {
        res.status(403);
        next(new Error('Not authorized for VIP content'));
    }
};

module.exports = { admin, vip };
