import React from "react";
import { Formik, FormikErrors } from "formik";

import Button from "../components/button";

import styles from "./form.module.css";

interface FormValues {
  name: string;
  recommendation: string;
  year: string;
  medium: string;
  message: string;
}

interface FormProps {
  /** Mark every field touched so validation errors show immediately. */
  showErrors?: boolean;
}

export default function Form({ showErrors }: FormProps) {
  const [successMessage, setSuccessMessage] = React.useState("");
  // Unique per instance so the guidebook can render the form twice.
  const id = React.useId();

  return (
    <Formik<FormValues>
      initialValues={{
        name: "",
        recommendation: "",
        year: "",
        medium: "",
        message: "",
      }}
      initialTouched={
        showErrors
          ? {
              name: true,
              recommendation: true,
              year: true,
              medium: true,
              message: true,
            }
          : undefined
      }
      validateOnMount
      validate={(values) => {
        const errors: FormikErrors<FormValues> = {};
        if (!values.recommendation.trim())
          errors.recommendation = "Please enter a recommendation.";
        if (!values.year.trim()) errors.year = "Please enter a year.";
        if (!values.medium.trim()) errors.medium = "Please enter a medium.";
        if (!values.name.trim()) errors.name = "Please enter your name.";
        return errors;
      }}
      onSubmit={(values, { resetForm, setSubmitting }) => {
        fetch("api/slack", {
          method: "POST",
          body: JSON.stringify(values),
        })
        fetch("api/recommendation", {
          method: "POST",
          body: JSON.stringify(values),
        }).then(() => {
          resetForm();
          setSubmitting(false);
          setSuccessMessage(
            `Thank you for your submission! It will be reviewed shortly.`
          );
        });
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
        isSubmitting,
        isValid,
      }) => (
        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >
          <label className={styles.label} htmlFor={`${id}-recommendation`}>
            Recommendation
          </label>
          <input
            className={styles.input}
            maxLength={48}
            id={`${id}-recommendation`}
            name="recommendation"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.recommendation}
          />
          {errors.recommendation && touched.recommendation && (
            <p className={styles.error}>{errors.recommendation}</p>
          )}

          <label className={styles.label} htmlFor={`${id}-year`}>
            Year
          </label>
          <input
            className={styles.input}
            maxLength={16}
            id={`${id}-year`}
            name="year"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.year}
          />
          {errors.year && touched.year && (
            <p className={styles.error}>{errors.year}</p>
          )}

          <label className={styles.label} htmlFor={`${id}-medium`}>
            Medium
          </label>
          <input
            className={styles.input}
            maxLength={32}
            id={`${id}-medium`}
            name="medium"
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Film, Book, Series..."
            value={values.medium}
          />
          {errors.medium && touched.medium && (
            <p className={styles.error}>{errors.medium}</p>
          )}

          <label className={styles.label} htmlFor={`${id}-name`}>
            Your Name
          </label>
          <input
            className={styles.input}
            maxLength={32}
            id={`${id}-name`}
            name="name"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.name}
          />
          {errors.name && touched.name && (
            <p className={styles.error}>{errors.name}</p>
          )}

          <label className={styles.label} htmlFor={`${id}-message`}>
            Message
          </label>
          <textarea
            className={styles.textarea}
            maxLength={140}
            id={`${id}-message`}
            name="message"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.message}
          />
          {errors.message && touched.message && (
            <p className={styles.error}>{errors.message}</p>
          )}

          <Button
            disabled={isSubmitting || !isValid}
            type="submit"
          >
            Submit
          </Button>
          <p role="status">{successMessage}</p>
        </form>
      )}
    </Formik>
  );
}
