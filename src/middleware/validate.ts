export function validate(schema: any) {
  return (req: any, res: any, next: any) => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error: any) {
      if (error.issues) {
        const details = error.issues.map((issue: any) => ({
          field: issue.path.join(".") || "unknown",
          message: issue.message,
          code: issue.code,
        }));

        return res.status(400).json({
          error: "Validation failed",
          details,
        });
      }

      return res.status(400).json({
        error: "Validation failed",
        message: error.message,
      });
    }
  };
}